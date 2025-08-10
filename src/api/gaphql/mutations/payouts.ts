import { gql } from "@apollo/client";

const ADD_BANK_ACCOUNT = gql `
addBankAccount(
    sellerId: "2f28654a-fa47-40cb-92a7-4b4807052191",
    bankInfo: {
      account_number: "000123456789",
      routing_number: "110000000",
      account_holder_name: "John Doe",
      account_holder_type: "individual",
      country: "US",
      currency: "usd"
    }
  )
}`

export const WITHDRAW_PAYOUT = gql`
  mutation {
    withdraw(
    sellerId: "2f28654a-fa47-40cb-92a7-4b4807052191",
    amount: 5
  )
  }
`;

export default {
    ADD_BANK_ACCOUNT,
    WITHDRAW_PAYOUT
}