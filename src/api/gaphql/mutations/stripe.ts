import { gql } from "@apollo/client";

const CREATE_PAYMENT_INTENT = gql`
  mutation CreatePaymentIntent($amount: Float!, $currency: String!, $sellerId: String!) {
    createPaymentIntent(amount: $amount, currency: $currency, sellerId: $sellerId) 
  }
`;

const GET_STRIPE_OAUTH_URL = gql`
  mutation GetStripeOAuthUrl($sellerId: String!) {
    getStripeOAuthUrl(sellerId: $sellerId) {
      url
    }
  }
`;

export default {
  CREATE_PAYMENT_INTENT, GET_STRIPE_OAUTH_URL}