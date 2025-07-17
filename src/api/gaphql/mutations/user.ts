import { gql } from "@apollo/client";

const REGISTER_USER = gql`
  mutation RegisterUser($input: RegisterUserInput!) {
    registerUser(input: $input) {
      auth {
        token
      }
    }
  }
`;

export default { REGISTER_USER };