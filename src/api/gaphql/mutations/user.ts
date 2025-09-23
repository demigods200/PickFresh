import { gql } from "@apollo/client";

const REGISTER_USER = gql`
  mutation RegisterUser($input: RegisterUserInput!) {
    registerUser(input: $input) {
      auth {
        token
        expiresIn
      }
      user {
        id
        email
      }
    }
  }
`;

const SIGN_IN_WITH_FIREBASE = gql`
  mutation SignInWithFirebase($idToken: String!) {
    signInWithFirebase(idToken: $idToken) {
      auth {
        token
        expiresIn
      }
      user {
      id
      email
      firstName
      lastName
      phoneNumber
      userType
    }
    }
  }
`

const SIGN_IN_BY_EMAIL_PASSWORD = gql`
  mutation SignInByEmailAndPassword($email: String!, $password: String!) {
  signInByEmailAndPassword(input: {
    email: $email
    password: $password
  }) {
    auth {
      token
      expiresIn
    }
    user {
      id
      email
    }
  }
}
`;

const VALIDATE_TOKEN = gql `
mutation ValidateToken($input: ValidateTokenInput!) {
  validateToken(input: $input) {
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
      zipcode
      country
    }
  }
}
`;

const UPDATE_USER_PROFILE = gql`
mutation UpdateUserProfile($input: UpdateUserInput!) {
    updateUser(input: $input) {
      id
      email
      firstName
      lastName
      phoneNumber
      userType
      createdAt
      updatedAt
      address {
        street
        city
        state
        zipcode
        country
      }
    }
  }
`;

const RESET_PASSWORD = gql`
mutation ResetPassword($input: ResetPasswordInput!) {
  resetPassword(input: $input)
}
`

const ADD_BANK_ACCOUNT = gql`
mutation AddBankAccount($bankInfo: BankInput!, $sellerId: String!) {
  addBankAccount(bankInfo: $bankInfo, sellerId: $sellerId)
}
`

const SIGN_IN_WITH_FIREBASE_TOKEN = gql`
mutation SignInWithFirebase($idToken: String!) {
  signInWithFirebase(idToken: $idToken) {
    auth {
      token
      expiresIn
    }
    user {
      id
      email
      createdAt
      firstName
      lastName
      phoneNumber
      userType
    }
  }
}
`


export default { REGISTER_USER, SIGN_IN_WITH_FIREBASE, SIGN_IN_BY_EMAIL_PASSWORD, VALIDATE_TOKEN, UPDATE_USER_PROFILE, RESET_PASSWORD, ADD_BANK_ACCOUNT, SIGN_IN_WITH_FIREBASE_TOKEN };