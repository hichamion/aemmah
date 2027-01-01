/**
 * Supabase rows and Storage files → Firestore documents: the reverse of transform.mjs, used to roll back to
 * Firestore (rollback-to-firestore.mjs). Files go back where the Firestore version kept them: data URLs in the
 * documents, PDFs and documents in chunks of 700,000 base64 characters.
 *
 * Invariant (tests/firestore-migration.test.mjs and the rollback's own check): transform(reverse(rows)) = rows.
 */

export const CHUNK = 700_000;

const iso = (v) => (v == null || v === '' ? null : new Date(v).toISOString());
/** Leave out null values (Firestore documents simply lacked those fields). */
const defined = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined));
/** A timestamp stored as a Firestore timestamp (not a string): visits / visitors. */
export const TIMESTAMP = Symbol('timestamp');
const timestamp = (v) => ({ [TIMESTAMP]: iso(v) });

/**
 * @param tables   rows by table (as returned by PostgREST or by transform)
 * @param fileOf   (bucket, path) → Buffer of the stored object
 * @returns Map of document path ("users/abc", "posts/p/comments/c") → plain fields
 */
export function toFirestoreDocs(tables, fileOf, { supabaseUrl = '' } = {}) {
  const docs = new Map();
  const put = (path, fields) => docs.set(path, fields);
  const dataUrl = (bucket, path, mime) => (path ? `data:${mime};base64,${fileOf(bucket, path).toString('base64')}` : '');
  const mimeOf = (path) => ({ png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', pdf: 'application/pdf', mp3: 'audio/mpeg' })[path.split('.').pop()];
  const publicPhotos = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/photos/`;
  const T = (name) => tables[name] || [];

  for (const r of T('admins')) put(`admins/${r.uid}`, defined({ note: r.note || null }));
  for (const r of T('users')) {
    let photoURL = r.photo_url;
    if (photoURL && supabaseUrl && photoURL.startsWith(publicPhotos)) {
      const path = decodeURIComponent(photoURL.slice(publicPhotos.length));
      photoURL = dataUrl('photos', path, mimeOf(path));
    }
    put(`users/${r.uid}`, defined({
      ...r.legacy, uid: r.uid, email: r.email, displayName: r.display_name, photoURL, provider: r.provider, role: r.role,
      verified: r.verified, createdAt: iso(r.created_at), privacyAcceptedAt: iso(r.privacy_accepted_at),
      deletionRequestedAt: iso(r.deletion_requested_at), deletionRestore: r.deletion_restore, mosqueAlertEmails: r.mosque_alert_emails,
    }));
  }
  for (const r of T('imams')) {
    put(`imams/${r.id}`, defined({
      ownerUid: r.owner_uid, name: r.name, age: r.age, country: r.country, nationality: r.nationality, titles: r.titles,
      currentJob: r.current_job, experiences: r.experiences, certificates: r.certificates, preferredLocations: r.preferred_locations,
      languageList: r.language_list, maritalStatus: r.marital_status, khateeb: r.khateeb, livesInEurope: r.lives_in_europe,
      recitationMeta: r.recitation_meta, hasVisa: r.has_visa, visaDetails: r.visa_details, hasCerts: r.has_certs, degree: r.degree,
      riwaya: r.riwaya, languages: r.languages, germanLevel: r.german_level, youtubeUrl: r.youtube_url, cvText: r.cv_text,
      availabilityState: r.availability_state, ramadanNote: r.ramadan_note, availableAfterDate: r.available_after_date,
      photo: r.photo_path ? dataUrl('photos', r.photo_path, mimeOf(r.photo_path)) : '',
      visaFilePath: r.visa_file_path, visaFileName: r.visa_file_name, certsFilePath: r.certs_file_path, certsFileName: r.certs_file_name,
      approvalStatus: r.approval_status, isVerified: r.is_verified, createdAt: iso(r.created_at), updatedAt: iso(r.updated_at),
    }));
  }
  for (const r of T('imam_contacts')) put(`imamContacts/${r.imam_id}`, { ownerUid: r.owner_uid, phone: r.phone, whatsapp: r.whatsapp, email: r.email });
  const chunked = (prefix, base64) => {
    const n = Math.max(1, Math.ceil(base64.length / CHUNK));
    for (let i = 0; i < n; i++) put(`${prefix}/chunks/${i}`, { data: base64.slice(i * CHUNK, (i + 1) * CHUNK) });
    return n;
  };
  for (const r of T('private_docs')) {
    const b64 = fileOf('private-docs', r.storage_path).toString('base64');
    const chunkCount = chunked(`privateDocs/${r.id}`, b64);
    put(`privateDocs/${r.id}`, { ownerUid: r.owner_uid, imamId: r.imam_id, kind: r.kind, name: r.name, mime: r.mime, size: r.size, chunkCount, createdAt: iso(r.created_at) });
  }
  for (const r of T('recitations')) {
    put(`recitations/${r.imam_id}`, {
      ownerUid: r.owner_uid, audio: dataUrl('recitations', r.storage_path, 'audio/mpeg'), kind: r.kind, title: r.title,
      durationSec: Number(r.duration_sec), visibility: r.visibility, createdAt: iso(r.created_at),
    });
  }
  for (const r of T('mosques')) {
    put(`mosques/${r.id}`, defined({
      ownerUid: r.owner_uid, mosqueName: r.mosque_name, legalName: r.legal_name, country: r.country, city: r.city, fullAddress: r.full_address,
      lookingType: r.looking_type, riwayaRequired: r.riwaya_required, activeState: r.active_state, requirements: r.requirements,
      details: r.details, salaryAndBenefits: r.salary_and_benefits, housingProvided: r.housing_provided,
      photo: r.photo_path ? dataUrl('photos', r.photo_path, mimeOf(r.photo_path)) : '',
      approvalStatus: r.approval_status, approvedAt: iso(r.approved_at), createdAt: iso(r.created_at), updatedAt: iso(r.updated_at),
    }));
  }
  for (const r of T('mosque_contacts')) {
    put(`mosqueContacts/${r.mosque_id}`, { ownerUid: r.owner_uid, contactPerson: r.contact_person, phone: r.phone, whatsapp: r.whatsapp, email: r.email });
  }
  for (const r of T('applications')) {
    put(`applications/${r.id}`, {
      mosqueId: r.mosque_id, mosqueOwnerUid: r.mosque_owner_uid, mosqueName: r.mosque_name, imamId: r.imam_id, imamUid: r.imam_uid,
      imamName: r.imam_name, imamCountry: r.imam_country, imamRiwaya: r.imam_riwaya, appliedAt: iso(r.applied_at), status: r.status, note: r.note,
    });
  }
  for (const r of T('messages')) {
    put(`messages/${r.id}`, defined({
      participants: r.participants, senderUid: r.sender_uid, senderType: r.sender_type, senderName: r.sender_name, receiverUid: r.receiver_uid,
      receiverType: r.receiver_type, receiverName: r.receiver_name, subject: r.subject, content: r.content, sentAt: iso(r.sent_at),
      isRead: r.is_read, readAt: iso(r.read_at), category: r.category, relatedMosqueId: r.related_mosque_id, relatedImamId: r.related_imam_id,
    }));
  }
  for (const r of T('reports')) {
    put(`reports/${r.id}`, {
      targetType: r.target_type, targetId: r.target_id, targetName: r.target_name, reason: r.reason, details: r.details,
      reporterUid: r.reporter_uid, reporterRole: r.reporter_role, reportedAt: iso(r.reported_at), status: r.status,
    });
  }
  for (const r of T('feedback')) {
    put(`feedback/${r.id}`, defined({ kind: r.kind, name: r.name, email: r.email, message: r.message, senderUid: r.sender_uid, createdAt: iso(r.created_at), status: r.status }));
  }
  for (const r of T('testimonials')) {
    put(`testimonials/${r.id}`, defined({
      name: r.name, role: r.role, bio: r.bio, city: r.city, idea: r.idea, design: r.design, suggestions: r.suggestions, text: r.text,
      createdAt: iso(r.created_at), status: r.status, pinned: r.pinned, uid: r.uid, editedAt: iso(r.edited_at),
    }));
  }
  for (const r of T('testimonial_contacts')) put(`testimonialContacts/${r.testimonial_id}`, { contact: r.contact, createdAt: iso(r.created_at) });
  for (const r of T('community_settings')) {
    put(`communitySettings/${r.id}`, defined({ ...r.extra, postingEnabled: r.posting_enabled, categories: r.categories, libraryCategories: r.library_categories, templates: r.templates }));
  }
  for (const r of T('posts')) {
    put(`posts/${r.id}`, {
      authorUid: r.author_uid, authorName: r.author_name, authorImamId: r.author_imam_id, type: r.type, category: r.category, title: r.title,
      body: r.body, images: r.images, files: r.files, poll: r.poll, pollCounts: r.poll_counts, status: r.status, pinned: r.pinned,
      inLibrary: r.in_library, libraryCategory: r.library_category, likeCount: r.like_count, dislikeCount: r.dislike_count,
      commentCount: r.comment_count, lastCommentId: r.last_comment_id, createdAt: iso(r.created_at), updatedAt: iso(r.updated_at),
      publishedAt: iso(r.published_at) ?? '',
    });
  }
  for (const r of T('post_votes')) put(`posts/${r.post_id}/votes/${r.uid}`, { value: r.value });
  for (const r of T('post_poll_votes')) put(`posts/${r.post_id}/pollVotes/${r.uid}`, { option: r.option });
  for (const r of T('post_comments')) {
    put(`posts/${r.post_id}/comments/${r.id}`, {
      authorUid: r.author_uid, authorName: r.author_name, authorImamId: r.author_imam_id, body: r.body, parentId: r.parent_id, createdAt: iso(r.created_at),
    });
  }
  for (const r of T('media')) put(`media/${r.id}`, { ownerUid: r.owner_uid, data: dataUrl('community', r.storage_path, r.mime), createdAt: iso(r.created_at) });
  for (const r of T('files')) {
    const chunkCount = chunked(`files/${r.id}`, fileOf('community', r.storage_path).toString('base64'));
    put(`files/${r.id}`, { ownerUid: r.owner_uid, name: r.name, size: r.size, chunkCount, mime: r.mime, createdAt: iso(r.created_at) });
  }
  for (const r of T('saved_posts')) put(`users/${r.uid}/saved/${r.post_id}`, { savedAt: iso(r.saved_at), folder: r.folder });
  for (const r of T('notifications')) {
    put(`users/${r.uid}/notifications/${r.id}`, {
      type: r.type, postId: r.post_id, postTitle: r.post_title, fromUid: r.from_uid, fromName: r.from_name, createdAt: iso(r.created_at), read: r.read,
    });
  }
  for (const kind of ['visits', 'visitors']) for (const r of T(kind)) put(`${kind}/${r.id}`, { at: timestamp(r.at) });
  for (const r of T('profile_stats')) put(`profileStats/${r.id}`, { views: r.views, plays: r.plays });
  for (const r of T('announcements')) {
    put(`announcements/${r.id}`, {
      chip: r.chip, title: r.title, text: r.text, cta: r.cta, target: r.target, url: r.url,
      image: r.image_path ? dataUrl('photos', r.image_path, mimeOf(r.image_path)) : '', order: r.sort_order, active: r.active,
      createdAt: iso(r.created_at), updatedAt: iso(r.updated_at),
    });
  }
  for (const r of T('site_settings')) {
    put(`siteSettings/${r.id}`, r.id === 'support'
      ? { enabled: r.enabled, handle: r.handle, people: r.people, mosques: r.mosques }
      : { showDefaultSlides: r.show_default_slides });
  }
  for (const r of T('profile_edits')) {
    put(`profileEdits/${r.id}`, {
      targetType: r.target_type, targetId: r.target_id, targetName: r.target_name, ownerUid: r.owner_uid, editorUid: r.editor_uid,
      at: iso(r.at), changes: r.changes, photoChanged: r.photo_changed, reviewedAt: iso(r.reviewed_at), reviewedBy: r.reviewed_by,
      revertedAt: iso(r.reverted_at),
    });
  }
  for (const r of T('job_state')) if (!/^(migration|maintenance):/.test(r.id)) put(`jobState/${r.id}`, r.data);
  for (const r of T('welcomes')) {
    put(`welcomes/${r.id}`, defined({ kind: r.kind, ownerUid: r.owner_uid, name: r.name, sentAt: iso(r.sent_at), email: r.email, emailId: r.email_id, emailedAt: iso(r.emailed_at) }));
  }
  for (const r of T('feedback_emails')) put(`feedbackEmails/${r.id}`, defined({ resendId: r.resend_id, sentAt: iso(r.sent_at) }));
  for (const r of T('mosque_announcements')) {
    put(`mosqueAnnouncements/${r.id}`, defined({
      ...r.data, mosqueName: r.mosque_name, sentAt: iso(r.sent_at), imams: r.imams, email: r.email, emailedTo: r.emailed_to, emailedAt: iso(r.emailed_at),
    }));
  }
  return docs;
}

/** Plain fields → Firestore REST typed values. */
export function encodeValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'object' && TIMESTAMP in v) return { timestampValue: v[TIMESTAMP] };
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encodeValue) } };
  if (typeof v === 'object') return { mapValue: { fields: encodeFields(v) } };
  throw new Error(`Cannot encode ${typeof v}`);
}
export const encodeFields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, encodeValue(v)]));
