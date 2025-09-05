import { gql } from "@apollo/client";

export const GET_ORDERS = gql`
  query BuyerOrders($buyerId: String!) {
    buyerOrders(buyerId: $buyerId) {
      id
      status
      items {
        product { 
          id 
          name
          seller
        }
        quantity
        price
        totalPrice
      }
      buyer { firstName lastName }
      createdAt
    }
  }
`;

export const GET_ORDER = gql`
  query OrderById($orderId: String!) {
    orderById(orderId: $orderId) {
      id
      status
      items {
        product { id name }
        quantity
        price
        totalPrice
      }
      buyer { id name }
      seller { id name }
    }
  }
`;

export const GET_SELLER_ORDERS = gql`
  query SellerOrders($sellerId: String!) {
    sellerOrders(sellerId: $sellerId) {
      id
      status
      items {
        product { id name }
        quantity
        price
        totalPrice
      }
      createdAt
    }
  }
`;

export default {
  GET_ORDERS,
  GET_ORDER,
  GET_SELLER_ORDERS
};
