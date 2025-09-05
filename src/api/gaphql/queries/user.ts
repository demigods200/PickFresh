import { gql } from "@apollo/client";

const GET_USER_PROFILE = gql`
query Profile {
  profile {
    address {
      city
      country
      state
      street
      zipCode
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

const GET_USER_BY_ID = gql`
query User($input: UserQueryInput!) {
  user(input: $input) {
    lastName
    firstName
  }
}
`;

export default {
  GET_USER_PROFILE,
  GET_USER_BY_ID
};