import { PrismaClient } from '@prisma/client';
// @ts-ignore - 暂时忽略类型检查
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

async function main() {
  console.log('Seeding database...');

  // 1. 创建分类
  const categories = [
    { name: '电子产品' },
    { name: '书籍教材' },
    { name: '服装鞋包' },
    { name: '生活用品' },
    { name: '运动器材' },
  ];

  for (const category of categories) {
    try {
      await prisma.category.create({
        data: category,
      });
    } catch (error) {
      // 忽略重复创建的错误
      console.log(`Category ${category.name} already exists, skipping...`);
    }
  }

  // 2. 创建测试用户
  const testPassword = await hashPassword('123456');

  const users = [
    {
      username: 'admin',
      email: 'admin@example.com',
      password: testPassword,
      name: '管理员',
    },
    {
      username: 'user1',
      email: 'user1@example.com',
      password: testPassword,
      name: '用户1',
    },
    {
      username: 'user2',
      email: 'user2@example.com',
      password: testPassword,
      name: '用户2',
    },
  ];

  for (const user of users) {
    try {
      await prisma.user.create({
        data: user,
      });
    } catch (error) {
      // 忽略重复创建的错误
      console.log(`User ${user.email} already exists, skipping...`);
    }
  }

  // 3. 获取用户和分类
  const admin = await prisma.user.findUnique({ where: { email: 'admin@example.com' } });
  const user1 = await prisma.user.findUnique({ where: { email: 'user1@example.com' } });
  const user2 = await prisma.user.findUnique({ where: { email: 'user2@example.com' } });

  const electronicsCategory = await prisma.category.findUnique({ where: { name: '电子产品' } });
  const booksCategory = await prisma.category.findUnique({ where: { name: '书籍教材' } });
  const clothingCategory = await prisma.category.findUnique({ where: { name: '服装鞋包' } });

  // 4. 创建测试物品
  const items = [
    {
      title: 'iPhone 13 128GB',
      description: '9成新，无划痕，配件齐全',
      price: 4999,
      condition: '九成新',
      status: 'available',
      userId: user1?.id || 1,
      categoryId: electronicsCategory?.id || 1,
    },
    {
      title: 'MacBook Pro 2020',
      description: '8成新，正常使用痕迹，电池健康度90%',
      price: 8999,
      condition: '八成新',
      status: 'available',
      userId: user1?.id || 1,
      categoryId: electronicsCategory?.id || 1,
    },
    {
      title: 'JavaScript高级程序设计',
      description: '全新，未拆封',
      price: 88,
      condition: '全新',
      status: 'available',
      userId: user2?.id || 2,
      categoryId: booksCategory?.id || 2,
    },
    {
      title: 'Python编程从入门到精通',
      description: '9成新，无笔记',
      price: 45,
      condition: '九成新',
      status: 'available',
      userId: user2?.id || 2,
      categoryId: booksCategory?.id || 2,
    },
    {
      title: 'Nike运动鞋',
      description: '8成新，尺码42',
      price: 199,
      condition: '八成新',
      status: 'available',
      userId: user1?.id || 1,
      categoryId: clothingCategory?.id || 3,
    },
  ];

  for (const item of items) {
    try {
      await prisma.item.create({
        data: item,
      });
    } catch (error) {
      // 忽略重复创建的错误
      console.log(`Item ${item.title} already exists, skipping...`);
    }
  }

  // 5. 创建测试资源
  const resources = [
    {
      title: '计算机网络课件',
      description: '计算机网络课程课件，包含TCP/IP协议详解',
      type: 'pdf',
      url: 'https://example.com/networking.pdf',
      status: 'approved',
      downloadCount: 100,
      userId: user1?.id || 1,
    },
    {
      title: '高等数学笔记',
      description: '高等数学上册知识点总结',
      type: 'note',
      url: 'https://example.com/math-notes.pdf',
      status: 'approved',
      downloadCount: 200,
      userId: user2?.id || 2,
    },
    {
      title: '大学物理实验报告模板',
      description: '大学物理实验报告模板，可直接使用',
      type: 'pdf',
      url: 'https://example.com/physics-template.pdf',
      status: 'pending',
      downloadCount: 0,
      userId: user1?.id || 1,
    },
  ];

  for (const resource of resources) {
    try {
      await prisma.resource.create({
        data: resource,
      });
    } catch (error) {
      // 忽略重复创建的错误
      console.log(`Resource ${resource.title} already exists, skipping...`);
    }
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
