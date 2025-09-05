import { gql } from "@apollo/client";

export const CREATE_ORDER = gql`
  mutation CreateOrder($buyerId: String!, $input: CreateOrderInput!) {
    createOrder(buyerId: $buyerId, input: $input) {
      id
      status
      items {
        id
        product { 
          id 
          name 
        }
        quantity
      }
    }
  }
`;

export const UPDATE_ORDER_STATUS = gql`
  mutation UpdateOrderStatus($input: UpdateOrderStatusInput!) {
    updateOrderStatus(input: $input) {
      status
      id
      buyer {
        firstName
      }
    }
  }
`;

export default {
  CREATE_ORDER,
  UPDATE_ORDER_STATUS
};
