import { gql } from "@apollo/client";

const GET_USER_PROFILE = gql`
query Profile {
  profile {
    address {
      city
      country
      state
      street
      zipcode
    }
    contact {
      email
      phoneNumber
    }
    id
    info {
      dateOfBirth
      firstName
      gender
      lastName
      middleName
      suffix
    }
  }
}
`;

// profile image is not included in the query yet
const GET_USER_BY_ID = gql`
query User($input: UserQueryInput!) {
  user(input: $input) {
    id
    email
    firstName
    lastName
    phoneNumber
    userType
    address {
      street
      city
      state
      country
      zipcode
    }
  }
}
`;



export default {
  GET_USER_PROFILE,
  GET_USER_BY_ID
};