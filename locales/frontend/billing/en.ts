/**
 * =============================================================================
 * BILLING LOCALE (en)
 * =============================================================================
 *
 * English translations for billing-related features.
 */

export const messages = {
  Billing: {
    title: "Billing",
    description: "Manage your subscription, payment methods, and invoices.",
    actions: {
      cancel: "Cancel Subscription",
      upgrade: "Upgrade Plan",
    },
    intervals: {
      month: "/month",
      year: "/year",
      one_time: "Lifetime",
    },
    cancelModal: {
      title: "Are you sure?",
      description:
        "Your subscription will remain active until the end of your current billing period. After that, you'll be downgraded to the Free plan.",
      confirm: "Yes, Cancel",
      cancel: "Keep Subscription",
    },
    status: {
      active: "Active",
      canceled: "Canceled",
      past_due: "Past Due",
      unpaid: "Unpaid",
      incomplete: "Incomplete",
      incomplete_expired: "Expired",
      trialing: "Trialing",
      pending: "Pending",
      all: "All Statuses",
      canceling: "Canceling",
      expiringBanner:
        "Your subscription ends on {date}. You'll be downgraded to the Free plan after this date.",
      expired: "Expired",
    },
    overview: {
      title: "Subscription Overview",
      currentPlan: "Current Plan",
      planPrefix: "You are on the ",
      planSuffix: " Plan",
      nextBillingDate: "Next billing date",
    },
    usage: {
      title: "Usage Limits",
      projects: "Projects",
      teamMembers: "Team Members",
      apiCalls: "API Calls/day",
      storage: "Storage",
      unlimited: "Unlimited",
    },
    history: {
      title: "Billing History",
      table: {},
      date: "Date",
      description: "Description",
      amount: "Amount",
      status: "Status",
      invoice: "Invoice",
      download: "Download",
      invoiceNumber: "Invoice #",
      empty: "No invoices yet",
      filter: {
        all: "All Invoices",
        paid: "Paid",
        failed: "Failed",
        pending: "Pending",
      },
    },
    subscriptions: {
      title: "Active Subscriptions",
      empty: "No active subscriptions",
      plan: "Plan",
      provider: "Provider",
      status: "Status",
      billingPeriod: "Billing Period",
      endsOn: "Ends on {date}",
      trialEnds: "Trial ends {date}",
      paidWithPolar: "Paid with Polar",
      from: "From",
      to: "To",
    },
    purchases: {
      title: "Purchased Products",
      empty: "No purchases yet",
      product: "Product",
      date: "Date",
      amount: "Amount",
      status: "Status",
      digital: "Digital Product",
      download: "Download",
    },
    paymentMethod: {
      title: "Payment Method",
      cardOnFile: "Card on file",
      manageViaPortal: "Manage Payment Methods",
      openCustomerPortal: "Open Customer Portal",
      noPaymentMethod: "No payment method on file",
      expires: "Expires {date}",
      creemPortalNote:
        "Managing your subscription will open Creem in a new window. Please return to this page after making changes.",
    },
    empty: {
      title: "No billing data",
      description: "Please contact support if you believe this is an error.",
      action: "Contact Support",
    },
    toasts: {
      cancelSuccess: "Subscription cancelled successfully",
      loadFailed: "Failed to load billing data",
      openingPortal: "Opening Portal...",
      downloadingInvoice: "Downloading invoice...",
      unexpectedError: "An unexpected error occurred",
    },
    serverActions: {
      featureDisabled: "This billing feature is not available",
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
      noSubscriptionMessage:
        "You need to subscribe to a plan before accessing the billing portal.",
      userExistsError:
        "An account with this email already exists. Please log in first.",
      accountCreateError: "Failed to create account. Please try again.",
      alreadySubscribedError:
        "You are already subscribed to this plan. Visit your billing dashboard to manage your subscription.",
    },
  },
  Checkout: {
    guest: {
      title: "Complete your purchase",
      description:
        "Enter your details to proceed to checkout page and subscribe to the {planName} {billingInterval} plan.",
      productDescription:
        "Enter your details to proceed to the checkout page and complete your purchase for {productName}.",
      plans: {
        starter: "Starter",
        pro: "Pro",
      },
      intervals: {
        month: "(monthly)",
        year: "(yearly)",
        one_time: "(Lifetime)",
      },
      labels: {
        name: "Full Name",
      },
      placeholders: {},
      disclaimer:
        "Subscription accounts are created after payment is confirmed. One-time purchase access is delivered by email.",
      submit: "Proceed to Payment",
      processing: "Processing...",
      loginLink: "Already have an account? Log in",
      errors: {
        exists: "Account already exists. Please log in.",
        error: "An error occurred during checkout.",
      },
    },
    success: {
      subscriptionTitle: "Subscribed Successfully!",
      subscriptionDescription:
        "Welcome to the {planName} {billingInterval} plan. Your account has been upgraded and you now have full access to the premium features in the {planName}.",
      productTitle: "Purchase Successful!",
      productDescription:
        "Thank you for purchasing {planName}. Your order is complete and you can download your files by clicking the button below.",
      guest: {
        title: "Check your email",
        description:
          "If you purchased a subscription, use the account setup email sent after payment confirmation. One-time purchase receipts and downloads are sent separately.",
      },
      invalid: {
        title: "No Active Checkout",
        description:
          "We couldn't find a valid checkout session. If you recently made a purchase, please check your email for the receipt or download link.",
        action: "View Pricing",
      },
      actions: {
        receipt: "View Receipt",
        goHome: "Home",
      },
      download: {
        preparing: "Preparing your download...",
        button: "Download {fileName}",
        expiry:
          "This download link expires in 72 hours. A copy has also been sent to your email.",
        error:
          "Download not available yet. Please check your email for the download link.",
      },
    },
    products: {
      pill: "Products",
      title: "Digital Products",
      description: "Premium resources to accelerate your next project.",
      errorCreate: "Failed to create checkout. Please try again.",
      errorGeneric: "Something went wrong. Please try again.",
      buyNow: "Buy Now",
      processing: "Processing...",
      oneTime: "one-time",
    },
  },
} as const;

export default messages;
