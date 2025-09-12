// src/graphql/auth.ts
import { gql } from '@apollo/client';

export const LOGIN_WITH_FIREBASE = gql`
  mutation LoginWithFirebase($token: String!) {
    loginWithFirebase(token: $token) {
      accessToken
      user {
        id
        email
      }
    }
  }
`;  

export default {
  LOGIN_WITH_FIREBASE
};