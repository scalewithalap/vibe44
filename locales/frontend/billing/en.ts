/**
 * =============================================================================
 * BILLING LOCALE (en)
 * =============================================================================
 *
 * English translations for billing-related features.
 */

export const billing = {
  serverActions: {
    invalidInput: "Invalid input",
    unauthorized: "Unauthorized",
    freeTierCheckoutError: "Cannot create checkout for free tier",
    profileNotFound: "Profile not found",
    priceNotConfigured: "Price not configured for {tier} {interval}",
    checkoutCreateError: "Failed to create checkout",
    checkoutSessionError: "Failed to create checkout session",
    noBillingAccount: "No billing account found",
    portalOpenError: "Failed to open portal",
    portalError: "Failed to open billing portal",
    noActiveSubscription: "No active subscription found",
    subscriptionCancelError: "Failed to cancel subscription",
    billingDataFetchError: "Failed to fetch billing data",
    orgNotFound: "Organization not found",
    onlyOwnerManageSeats: "Only the organization owner can manage seats",
    seatUpdateError: "Failed to update seats",
  },
} as const;

export default billing;
