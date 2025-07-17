import { gql } from "@apollo/client";

const GET_TERMS_AND_CONDITIONS = gql`
query ExampleQuery {
   termsAndConditions
   privacyPolicy
 }
`;

export default { GET_TERMS_AND_CONDITIONS };
