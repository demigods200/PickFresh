import { gql } from "@apollo/client";

const GET_USER_PROFILE = gql`
query GetUserProfile($input: UserQueryInput!) {
  user(input: $input) {
    id
    email
    firstName
    lastName
    phoneNumber
    address {
      street
      city
      state
      country
      zipcode
    }
  }
}
`

export default {  GET_USER_PROFILE };