/** One way for the user to show how old they are. The texts are in their language. */
export interface AgeCheckOption {
  /** One of `AgeCheckMethod`, or a newer one. */
  method: number;

  /** The company that does it. */
  vendor: string;

  title: string;
  description: string;
  provided_by?: string | null;

  /** Paths for an icon of 24 by 24, for methods that don't have their own. */
  icon?: { paths: { d: string; fill_rule?: string | null }[] } | null;
}

export interface AgeCheckOptions {
  methods: AgeCheckOption[];
  footer_message?: string | null;

  /** Shown when some of them don't work right now. */
  outage_banner_message?: string | null;
}

/** A check that was started. The user does it on a page of the company. */
export interface AgeCheck {
  /**
   * For an iframe with the camera and microphone. It posts a message with the `eventType` `Verification.Result` when it's
   * done, and `Widget.ExitReview` when the user leaves.
   */
  verification_webview_url?: string | null;

  verification_request_id?: string;
  verification_vendor_name?: string;
}

/** A person looks at it, for when none of the other ways worked. */
export interface AgeReview {
  /** `submitted` when it's waiting, `decided_teen` when it's done. Otherwise the user still has to fill it in. */
  status: string;

  verification_webview_url?: string | null;
  teen_age_range?: string | null;
  decided_passed?: boolean;
}
