import { gql } from "@apollo/client";

const CREATE_PRODUCT = gql `
mutation CreateProduct($images: Upload!) {
  createProduct(input: {
    name: "Test Lemon",
    category: "fruit",
    subCategory: "Citrus",
    type: "Lemon",
    variety: "Eureka",
    description: "Fresh Eureka Lemons",
    price: 2.99,
    quantity: 10,
    unit: "kg",
    size: "medium",
    bagsAvailable: 5,
    seller: "seller123",
    address: {
      street: "123 Orchard Rd",
      city: "Modesto",
      state: "CA",
      country: "USA",
      zipCode: "95350"
    },
    pickupSchedule: {
      date: "2025-07-01",
      startTime: "08:00",
      endTime: "17:00",
      repeat: "weekly"
    },
    photos: images
  }) {
    id
    name
    imageUrls
  }
}`

export const CREATE_PRODUCT_2 = gql`
  mutation CreateProduct($input: CreateProductInput!) {
    createProduct(input: $input) {
      id
      name
      imageUrls
    }
  }
`;

export default {
    CREATE_PRODUCT,
    CREATE_PRODUCT_2
}