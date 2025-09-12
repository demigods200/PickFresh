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

export default {GET_USER_PROFILE };