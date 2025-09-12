import { gql } from "@apollo/client";

export const CREATE_PRODUCT = gql`
  mutation CreateProduct($input: CreateProductInput!) {
    createProduct(input: $input) {
      id
      name
      photos
      category
      subCategory
      type
      variety
      description
      price
      quantity
      unit
      size
      bagsAvailable
      address {
        street
        city
        state
        country
        zipcode
      }
      pickupSchedule {
        date
        startTime
        endTime
        repeat
      }
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_FEEDBACK = gql`
mutation CreateFeedback($input: CreateFeedbackDto!) {
  createFeedback(input: $input) {
    id
    pickupExperience
    freshness
    flavor
    comment
  }
}
`

export const UPDATE_PRODUCT = gql`
  mutation UpdateProduct($updateProductId: ID!, $input: UpdateProductInput!) {
    updateProduct(id: $updateProductId, input: $input) {
      id
      name
      photos
      category
      subCategory
      type
      variety
      description
      price
      quantity
      unit
      size
      bagsAvailable
      address {
        street
        city
        state
        country
        zipcode
      }
      pickupSchedule {
        date
        startTime
        endTime
        repeat
      }
      createdAt
      updatedAt
    }
  }
`;



export default {
    CREATE_PRODUCT,
    UPDATE_PRODUCT
}