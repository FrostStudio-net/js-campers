import { validRange, type Enquiry } from './enquiry';

export type EnquiryResult = { status: 'demo' } | { status: 'invalid-dates' };
export type EnquirySubmitter = (enquiry: Enquiry) => Promise<EnquiryResult>;

// The demo adapter keeps the request in memory for validation only.
export const submitEnquiry: EnquirySubmitter = async ({ trip }) =>
  validRange(trip) ? { status: 'demo' } : { status: 'invalid-dates' };
