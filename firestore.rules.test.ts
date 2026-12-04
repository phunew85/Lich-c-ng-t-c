/**
 * Payload-First Security Test Specification for firestore.rules
 * Verifies the 12 adversarial payloads against the Eight Pillars invariants.
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcingPillar: string;
}

export const DIRTY_DOZEN_PAYLOADS: SecurityTestCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated schedule creation',
    collection: 'scheduleItems/item_1',
    operation: 'create',
    auth: null,
    payload: { title: 'Hop giao ban', visibility: 'school' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 2 & Verified Users Gate',
  },
  {
    id: 'DD-02',
    name: 'Unverified email schedule creation',
    collection: 'scheduleItems/item_2',
    operation: 'create',
    auth: { uid: 'u1', email: 'teacher@school.edu.vn', email_verified: false },
    payload: { title: 'Hop to', createdBy: 'u1' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Verified Email Gate (email_verified == true)',
  },
  {
    id: 'DD-03',
    name: 'Identity spoofing on createdBy',
    collection: 'scheduleItems/item_3',
    operation: 'create',
    auth: { uid: 'editor_1', email: 'editor@school.edu.vn', email_verified: true },
    payload: { title: 'Hop BGH', createdBy: 'another_uid' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 2 Identity Integrity',
  },
  {
    id: 'DD-04',
    name: 'Shadow ghost field injection',
    collection: 'scheduleItems/item_4',
    operation: 'create',
    auth: { uid: 'admin_1', email: 'phunew@gmail.com', email_verified: true },
    payload: { title: 'Hop BGH', ghostField: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 2 Strict Keys hasOnly',
  },
  {
    id: 'DD-05',
    name: 'Client timestamp forgery',
    collection: 'scheduleItems/item_5',
    operation: 'create',
    auth: { uid: 'admin_1', email: 'phunew@gmail.com', email_verified: true },
    payload: { title: 'Hop BGH', createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Temporal Integrity (request.time)',
  },
  {
    id: 'DD-06',
    name: 'Path ID poisoning with invalid characters',
    collection: 'scheduleItems/invalid id with spaces and $',
    operation: 'create',
    auth: { uid: 'admin_1', email: 'phunew@gmail.com', email_verified: true },
    payload: { title: 'Hop BGH' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 3 Path Variable Hardening',
  },
  {
    id: 'DD-07',
    name: 'Self-privilege escalation to editors',
    collection: 'editors/attacker_uid',
    operation: 'create',
    auth: { uid: 'attacker_uid', email: 'teacher@school.edu.vn', email_verified: true },
    payload: { uid: 'attacker_uid', email: 'teacher@school.edu.vn', roleLabel: 'Admin' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Tiered Identity / Admin Gate',
  },
  {
    id: 'DD-08',
    name: 'Email spoofing without verification',
    collection: 'editors/spoof_uid',
    operation: 'create',
    auth: { uid: 'spoof_uid', email: 'phunew@gmail.com', email_verified: false },
    payload: { uid: 'spoof_uid', email: 'phunew@gmail.com', roleLabel: 'Editor' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Email Spoofing Test (email_verified == true)',
  },
  {
    id: 'DD-09',
    name: 'Unfiltered list query attempting to scrape drafts',
    collection: 'scheduleItems',
    operation: 'list',
    auth: null,
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 8 Secure List Queries',
  },
  {
    id: 'DD-10',
    name: 'PII read on another staff editor record',
    collection: 'editors/other_uid',
    operation: 'get',
    auth: { uid: 'teacher_1', email: 'teacher@school.edu.vn', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 6 PII Isolation',
  },
  {
    id: 'DD-11',
    name: 'Non-admin mutation of cancelled schedule item',
    collection: 'scheduleItems/cancelled_item',
    operation: 'update',
    auth: { uid: 'editor_1', email: 'editor@school.edu.vn', email_verified: true },
    payload: { status: 'scheduled', title: 'Reopened illegally' },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Terminal State Locking',
  },
  {
    id: 'DD-12',
    name: 'Unbounded starredItemIds array injection',
    collection: 'staffSubscriptions/teacher_1',
    operation: 'create',
    auth: { uid: 'teacher_1', email: 'teacher@school.edu.vn', email_verified: true },
    payload: {
      userId: 'teacher_1',
      preferredDepartment: 'all',
      starredItemIds: Array.from({ length: 60 }, (_, i) => `id_${i}`),
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcingPillar: 'Pillar 5 Total Array Guarding',
  },
];
