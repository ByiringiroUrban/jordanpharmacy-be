import { Request, Response, NextFunction } from 'express';
import { prisma } from '../services/prisma.service';

export async function getCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json(
      categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        description: c.description || '',
        productCount: c._count.products,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      }))
    );
  } catch (err) {
    next(err);
  }
}

export async function getProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { category, search } = req.query;

    const where: any = {};

    if (category) {
      where.category = {
        slug: String(category),
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { summary: { contains: String(search), mode: 'insensitive' } },
        { description: { contains: String(search), mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: {
          select: { slug: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(
      products.map((p: any) => {
        const imageList = Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.imageUrl ? [p.imageUrl] : []);
        return {
          id: p.id,
          slug: p.slug,
          name: p.name,
          category: p.category.slug,
          categoryLabel: p.categoryLabel,
          price: p.price,
          sku: p.sku,
          summary: p.summary,
          description: p.description,
          specs: p.specs,
          images: imageList,
          sizes: p.sizes || [],
          colors: p.colors || [],
          inStock: p.inStock,
          imageUrl: imageList[0] || p.imageUrl || null,
        };
      })
    );
  } catch (err) {
    next(err);
  }
}

export async function getProductBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const slug = req.params.slug as string;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: {
          select: { slug: true, name: true },
        },
      },
    });

    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const p = product as any;
    const imageList = Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.imageUrl ? [p.imageUrl] : []);

    res.json({
      id: product.id,
      slug: product.slug,
      name: product.name,
      category: (product as any).category.slug,
      categoryLabel: product.categoryLabel,
      price: product.price,
      sku: product.sku,
      summary: product.summary,
      description: product.description,
      specs: product.specs,
      images: imageList,
      sizes: p.sizes || [],
      colors: p.colors || [],
      inStock: product.inStock,
      imageUrl: imageList[0] || product.imageUrl || null,
    });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, slug, description } = req.body;
    const catSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const category = await prisma.category.upsert({
      where: { slug: catSlug },
      update: { name, description },
      create: { name, slug: catSlug, description },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
    res.status(201).json({
      id: category.id,
      slug: category.slug,
      name: category.name,
      description: category.description || '',
      productCount: category._count?.products || 0,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const { name, slug, description } = req.body;
    const updatedSlug = slug || (name ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : undefined);

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(updatedSlug && { slug: updatedSlug }),
        ...(description !== undefined && { description }),
      },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    res.json({
      id: category.id,
      slug: category.slug,
      name: category.name,
      description: category.description || '',
      productCount: category._count?.products || 0,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    await prisma.category.delete({ where: { id } });
    res.json({ message: 'Category deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    let { categoryId, categoryLabel, category, ...rest } = req.body;

    const catSearch = categoryId || category;

    // Find category by ID or by slug
    let dbCategory = await prisma.category.findFirst({
      where: {
        OR: [
          { id: catSearch },
          { slug: catSearch },
        ],
      },
    });

    // Auto-create category if missing
    if (!dbCategory && catSearch) {
      const name = categoryLabel || catSearch.replace(/-/g, ' ');
      const slug = catSearch.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      dbCategory = await prisma.category.upsert({
        where: { slug },
        update: { name },
        create: { name, slug },
      });
    }

    if (!dbCategory) {
      res.status(400).json({ error: 'Valid category is required.' });
      return;
    }

    const createdProduct = await prisma.product.create({
      data: {
        ...rest,
        categoryId: dbCategory.id,
        categoryLabel: dbCategory.name,
      },
      include: {
        category: {
          select: { slug: true, name: true },
        },
      },
    });

    const imageList = Array.isArray(createdProduct.images) && (createdProduct.images as any[]).length > 0
      ? (createdProduct.images as string[])
      : (createdProduct.imageUrl ? [createdProduct.imageUrl] : []);

    res.status(201).json({
      id: createdProduct.id,
      slug: createdProduct.slug,
      name: createdProduct.name,
      category: createdProduct.category.slug,
      categoryLabel: createdProduct.categoryLabel,
      price: createdProduct.price,
      sku: createdProduct.sku,
      summary: createdProduct.summary,
      description: createdProduct.description,
      specs: createdProduct.specs,
      images: imageList,
      sizes: (createdProduct as any).sizes || [],
      colors: (createdProduct as any).colors || [],
      inStock: createdProduct.inStock,
      imageUrl: imageList[0] || createdProduct.imageUrl || null,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    const product = await prisma.product.update({
      where: { id },
      data: req.body,
    });
    res.json(product);
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params.id as string;
    await prisma.product.delete({ where: { id } });
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
