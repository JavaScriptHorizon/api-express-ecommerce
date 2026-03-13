import { prisma } from "../lib/prisma";
import { UserRole, StatusOrders } from "../src/generated/prisma/client";
import { faker } from "@faker-js/faker";

async function main() {

  // USERS
  const users = [];
  for (let i = 0; i < 5; i++) {
    const user = await prisma.user.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        password: "123456",
        role: UserRole.USER
      }
    });
    users.push(user);
  }

  // CATEGORIES
  const categoriesNames = [
    "T-Shirts",
    "Hoodies",
    "Jackets",
    "Jeans",
    "Pants",
    "Shorts",
    "Sweaters",
    "Shirts",
    "Dresses",
    "Skirts",
    "Shoes",
    "Sneakers",
    "Sandals",
    "Bags",
    "Accessories"
  ];

  const categories = [];

  for (const name of categoriesNames) {
    const category = await prisma.category.create({
      data: { name }
    });
    categories.push(category);
  }

  // BRANDS
  const brandsNames = ["Nike", "Adidas", "Puma", "Zara", "H&M"];
  const brands = [];

  for (const name of brandsNames) {
    const brand = await prisma.brand.create({
      data: { name }
    });
    brands.push(brand);
  }

  // PRODUCTS
  const products = [];

  for (let i = 0; i < 30; i++) {
    const product = await prisma.product.create({
      data: {
        title: faker.commerce.productName(),
        details: faker.commerce.productDescription(),
        price: Number(faker.commerce.price({ min: 10, max: 200 })),
        image: "shirt.png",
        quantity: faker.number.int({ min: 10, max: 100 }),
        sizes: ["S", "M", "L", "XL"],
        colors: ["black", "white", "blue", "red"],
        categoryId:
          categories[Math.floor(Math.random() * categories.length)].id,
        brandId: brands[Math.floor(Math.random() * brands.length)].id
      }
    });

    products.push(product);
  }

  // ADDRESS
  const address = await prisma.address.create({
    data: {
      userId: users[0].id,
      country: "Egypt",
      city: "Cairo",
      street: "Nasr City",
      phone: "01000000000"
    }
  });

  // ORDER
  const order = await prisma.order.create({
    data: {
      userId: users[0].id,
      totalPrice: 200,
      status: StatusOrders.PAID,
      addressId: address.id
    }
  });

  // ORDER ITEMS
  await prisma.orderItem.create({
    data: {
      orderId: order.id,
      productId: products[0].id,
      quantity: 2,
      price: products[0].price
    }
  });

  // REVIEW
  await prisma.review.create({
    data: {
      rating: 5,
      comment: "Very good product",
      userId: users[0].id,
      productId: products[0].id
    }
  });

  console.log("Seed completed 🌱");
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
