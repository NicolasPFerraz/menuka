import db from './client.js';

async function seedDatabase() {
  const user = await db.restaurants.create({
    data: {
      name: 'Test Restaurant',
      host_name: 'restaurant1',
      phone: '123-456-7890',
      address: '123 Test St',
    }
  });
  return user;
}

console.log(await seedDatabase());