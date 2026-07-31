import { PrismaClient, Role, ProviderStatus, MessageSender } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Jordan Pharmacy database...');

  // 1. Password hashing for seed users
  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 2. Create seed users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@jordanpharmacy.demo' },
    update: {},
    create: {
      id: 'u-admin',
      email: 'admin@jordanpharmacy.demo',
      name: 'Admin',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const provider1 = await prisma.user.upsert({
    where: { email: 'dr.chen@jordanpharmacy.demo' },
    update: {},
    create: {
      id: 'u-doc-1',
      email: 'dr.chen@jordanpharmacy.demo',
      name: 'Dr. Mia Chen',
      passwordHash,
      role: Role.PROVIDER,
      providerStatus: ProviderStatus.APPROVED,
    },
  });

  const provider2 = await prisma.user.upsert({
    where: { email: 'dr.ali@jordanpharmacy.demo' },
    update: {},
    create: {
      id: 'u-doc-2',
      email: 'dr.ali@jordanpharmacy.demo',
      name: 'Dr. Karim Ali',
      passwordHash,
      role: Role.PROVIDER,
      providerStatus: ProviderStatus.PENDING,
    },
  });

  const patient1 = await prisma.user.upsert({
    where: { email: 'sam@example.com' },
    update: {},
    create: {
      id: 'u-pat-1',
      email: 'sam@example.com',
      name: 'Sam Rivera',
      passwordHash,
      role: Role.PATIENT,
    },
  });

  console.log('Created Users:', { adminUser: adminUser.email, provider1: provider1.email, provider2: provider2.email, patient1: patient1.email });

  // 3. Create seed categories & products
  const categoryData = [
    { slug: 'joint-braces', name: 'Joint Braces', description: 'Stabilizers, ROM & ligament supports.' },
    { slug: 'casting', name: 'Casting Supplies', description: 'Fiberglass, plaster, padding, tools.' },
    { slug: 'mobility', name: 'Mobility Aids', description: 'Crutches, walkers, wheelchairs.' },
    { slug: 'post-op', name: 'Post-Op Recovery', description: 'CAM boots, immobilizers, cold therapy.' },
    { slug: 'wound-care', name: 'Wound Care', description: 'Dressings, bandages, antiseptics.' },
  ];

  const categoriesMap: Record<string, string> = {};

  for (const cat of categoryData) {
    const createdCat = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categoriesMap[cat.slug] = createdCat.id;
  }

  const seedProducts = [
    {
      id: 'p-001',
      slug: 'kintech-pro-ligament-brace',
      name: 'Kintech Pro Ligament Brace',
      categorySlug: 'joint-braces',
      categoryLabel: 'Stabilization',
      price: 145.0,
      sku: 'KIN-PRO-001',
      summary: 'Rigid ligament stabilization for ACL/PCL/MCL/LCL recovery.',
      description:
        'Rigid frame with adjustable ROM hinges. Suitable for post-surgical ligament rehabilitation. Low-profile design with breathable liner.',
      specs: [
        { label: 'Sizes', value: 'S–XXL' },
        { label: 'Material', value: 'Aluminum frame, neoprene liner' },
        { label: 'ROM', value: '0° – 120° adjustable' },
        { label: 'Certification', value: 'ISO 13485' },
      ],
      inStock: true,
      imageUrl: '/images/products/knee_brace_1784479809781.jpg',
    },
    {
      id: 'p-002',
      slug: 'aerowalk-tall-cam-boot',
      name: 'AeroWalk Tall CAM Boot',
      categorySlug: 'post-op',
      categoryLabel: 'Post-Op',
      price: 89.0,
      sku: 'AER-CAM-TAL',
      summary: 'Pneumatic tall CAM walker for stable ankle/foot immobilization.',
      description:
        'Adjustable air bladder for even compression. Rocker sole for natural gait. Ideal for stable fractures and severe sprains.',
      specs: [
        { label: 'Height', value: 'Tall (17 in)' },
        { label: 'Sizes', value: 'XS–XL' },
        { label: 'Pneumatic', value: 'Yes' },
      ],
      inStock: true,
      imageUrl: '/images/products/cam_boot_1784479820005.jpg',
    },
    {
      id: 'p-003',
      slug: 'carbonlite-ergonomic-crutches',
      name: 'CarbonLite Ergonomic Crutches',
      categorySlug: 'mobility',
      categoryLabel: 'Mobility',
      price: 210.0,
      sku: 'CRB-LT-002',
      summary: 'Ultra-light carbon fiber forearm crutches with shock absorption.',
      description:
        'Weight-tested carbon shafts, anatomical grips, and integrated shock tips. Designed for extended clinical use.',
      specs: [
        { label: 'Weight', value: '0.9 kg / pair' },
        { label: 'Load', value: 'up to 130 kg' },
        { label: 'Height range', value: '150–195 cm' },
      ],
      inStock: true,
      imageUrl: '/images/products/crutches_1784479831556.jpg',
    },
    {
      id: 'p-004',
      slug: 'fiberglass-casting-tape',
      name: 'Fiberglass Casting Tape (Box of 10)',
      categorySlug: 'casting',
      categoryLabel: 'Casting',
      price: 62.0,
      sku: 'FBG-CST-10',
      summary: 'Clinical fiberglass tape for lightweight, durable casts.',
      description:
        'Fast-setting fiberglass tape, radiolucent, water-tolerant. 4 in x 4 yd rolls, 10 per box. Latex-free.',
      specs: [
        { label: 'Width', value: '4 in' },
        { label: 'Length', value: '4 yd' },
        { label: 'Cure time', value: '3–5 min' },
      ],
      inStock: true,
      imageUrl: '/images/products/casting_tape_1784479842415.jpg',
    },
    {
      id: 'p-005',
      slug: 'cold-therapy-knee-wrap',
      name: 'Cold Therapy Knee Wrap',
      categorySlug: 'post-op',
      categoryLabel: 'Post-Op',
      price: 74.0,
      sku: 'CLD-KNE-01',
      summary: 'Circumferential cold + compression wrap for post-surgical swelling.',
      description:
        'Reusable gel inserts, adjustable compression, universal knee anatomy. Recommended for ACL post-op protocols.',
      specs: [
        { label: 'Coverage', value: 'Full knee' },
        { label: 'Gel packs', value: '2 included' },
      ],
      inStock: true,
      imageUrl: '/images/products/cold_wrap_1784479851797.jpg',
    },
    {
      id: 'p-006',
      slug: 'hydrocolloid-dressings-pack',
      name: 'Hydrocolloid Dressings (Pack of 20)',
      categorySlug: 'wound-care',
      categoryLabel: 'Wound Care',
      price: 34.0,
      sku: 'HYD-DRS-20',
      summary: 'Sterile hydrocolloid dressings for exudating wounds.',
      description:
        'Waterproof, breathable dressings that promote moist wound healing. Individually sealed sterile pouches.',
      specs: [
        { label: 'Size', value: '10 × 10 cm' },
        { label: 'Sterile', value: 'Yes' },
      ],
      inStock: true,
      imageUrl: '/images/products/dressings_1784479862232.jpg',
    },
    {
      id: 'p-007',
      slug: 'shoulder-immobilizer-sling',
      name: 'Universal Shoulder Immobilizer Sling',
      categorySlug: 'joint-braces',
      categoryLabel: 'Upper Limb',
      price: 48.0,
      sku: 'SHD-IMM-U',
      summary: 'Adjustable sling and swathe for post-op shoulder stabilization.',
      description:
        'Universal fit with contact-closure straps, breathable mesh, and abduction pillow attachment point.',
      specs: [
        { label: 'Fit', value: 'Universal' },
        { label: 'Side', value: 'Left / Right' },
      ],
      inStock: true,
      imageUrl: '/images/products/sling_1784479872327.jpg',
    },
    {
      id: 'p-008',
      slug: 'lumbar-decompression-belt',
      name: 'Lumbar Decompression Belt',
      categorySlug: 'joint-braces',
      categoryLabel: 'Spinal',
      price: 129.0,
      sku: 'LMB-DCP-01',
      summary: 'Air-inflatable lumbar traction belt for chronic lower back pain.',
      description:
        'Vertical traction via air chambers. Adjustable circumference, ergonomic contour. Non-clinical use permitted.',
      specs: [
        { label: 'Circumference', value: '70–130 cm' },
        { label: 'Traction', value: 'Air chambers × 8' },
      ],
      inStock: true,
      imageUrl: '/images/products/back_belt_1784479886189.jpg',
    },
  ];

  for (const p of seedProducts) {
    const categoryId = categoriesMap[p.categorySlug];
    if (categoryId) {
      await prisma.product.upsert({
        where: { slug: p.slug },
        update: {
          name: p.name,
          price: p.price,
          sku: p.sku,
          summary: p.summary,
          description: p.description,
          specs: p.specs,
          sizes: (p as any).sizes || ['S', 'M', 'L', 'XL'],
          colors: (p as any).colors || ['Grey', 'Black'],
          inStock: p.inStock,
          imageUrl: p.imageUrl,
          categoryId,
          categoryLabel: p.categoryLabel,
        },
        create: {
          id: p.id,
          slug: p.slug,
          name: p.name,
          categoryId,
          categoryLabel: p.categoryLabel,
          price: p.price,
          sku: p.sku,
          summary: p.summary,
          description: p.description,
          specs: p.specs,
          sizes: (p as any).sizes || ['S', 'M', 'L', 'XL'],
          colors: (p as any).colors || ['Grey', 'Black'],
          inStock: p.inStock,
          imageUrl: p.imageUrl,
        },
      });
    }
  }

  console.log('Seeded Products.');

  // 4. Create seed Provider Application
  await prisma.providerApplication.upsert({
    where: { id: 'app-1' },
    update: {},
    create: {
      id: 'app-1',
      userId: provider2.id,
      name: 'Dr. Karim Ali',
      email: 'dr.ali@jordanpharmacy.demo',
      license: 'GMC 7788221',
      specialty: 'Orthopedic Surgery',
      documents: ['gmc-license.pdf', 'id-verification.pdf'],
      status: ProviderStatus.PENDING,
    },
  });

  // 5. Create seed Thread and Messages
  const thread = await prisma.thread.upsert({
    where: { id: 't-1' },
    update: {},
    create: {
      id: 't-1',
      patientEmail: 'sam@example.com',
      patientName: 'Sam Rivera',
      providerId: provider1.id,
      providerName: 'Dr. Mia Chen',
      subject: 'Knee brace recommendation',
    },
  });

  await prisma.message.upsert({
    where: { id: 'm-1' },
    update: {},
    create: {
      id: 'm-1',
      threadId: thread.id,
      from: MessageSender.PATIENT,
      authorName: 'Sam Rivera',
      body: 'Hi Dr. Chen, I had an MCL sprain 2 weeks ago. Which brace would you recommend?',
    },
  });

  await prisma.message.upsert({
    where: { id: 'm-2' },
    update: {},
    create: {
      id: 'm-2',
      threadId: thread.id,
      from: MessageSender.PROVIDER,
      authorName: 'Dr. Mia Chen',
      body: "Hi Sam — I'd suggest the Kintech Pro with ROM set to 0–90°. I can order it for you if you want.",
    },
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
