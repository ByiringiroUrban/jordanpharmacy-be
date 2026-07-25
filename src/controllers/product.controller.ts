import { Request, Response, NextFunction } from 'express';
import { prisma } from '../services/prisma.service';

export async function getCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
    res.json(categories);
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
      products.map((p: any) => ({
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
        inStock: p.inStock,
        imageUrl: p.imageUrl,
      }))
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
      inStock: product.inStock,
      imageUrl: product.imageUrl,
    });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const product = await prisma.product.create({
      data: req.body,
    });
    res.status(201).json(product);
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
