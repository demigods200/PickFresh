import { gql } from "@apollo/client";

const GET_PRODUCTS = gql`
query GetAllProducts {
  products {
    id
    name
    photos
    seller
    address {
      street
      city
      state
      country
      zipCode
    }
    price
    quantity
    unit
    size
    bagsAvailable
    pickupSchedule {
      date
      startTime
      endTime
      repeat
    }
    category
    subCategory
    type
    variety
    description
    createdAt
    updatedAt
  }
}`;

const GET_PRODUCT = gql`
query GetProduct($id: String!) {
  product(id: $id) {
    id
    name
    type
    price
    imageUrls
  }
}
`

export default { GET_PRODUCTS, GET_PRODUCT };
