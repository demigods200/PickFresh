import { gql } from "@apollo/client";

const ADD_BANK_ACCOUNT = gql `
mutation AddBankAccount($bankInfo: BankInput!, $sellerId: String!) {
  addBankAccount(bankInfo: $bankInfo, sellerId: $sellerId)
}
`

export const WITHDRAW_PAYOUT = gql`
  mutation {
    withdraw(
    sellerId: "2f28654a-fa47-40cb-92a7-4b4807052191",
    amount: 5
  )
  }
`;

export const WITHDRAW_TO_BANK = gql`  
  mutation WithdrawToBank($input: WithdrawInput!) {
    withdrawToBank(input: $input) {
      success
      message
      transactionId
    }
  }
`;

export const GET_BALANCE = gql`
  query {
    getBalance
  }
`;


export default {
    ADD_BANK_ACCOUNT,
    WITHDRAW_PAYOUT,
    GET_BALANCE,
    WITHDRAW_TO_BANK
}