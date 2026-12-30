import { SiteSettings } from "../models/SiteSettings.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteCloudinaryAsset } from "../services/uploadService.js";
import { logAudit } from "../services/auditService.js";

export const getOrCreateSettings = async () => {
  let settings = await SiteSettings.findOne({ key: "global" });
  if (!settings) {
    settings = await SiteSettings.create({ key: "global" });
  }
  return settings;
};

const applySettingsPatch = async (settings, patch) => {
  if (patch.branding) {
    settings.branding = {
      ...(settings.branding?.toObject ? settings.branding.toObject() : settings.branding || {}),
      ...patch.branding,
    };
  }
  if (patch.profile) {
    if (
      patch.profile.avatar?.publicId &&
      settings.profile?.avatar?.publicId &&
      patch.profile.avatar.publicId !== settings.profile.avatar.publicId
    ) {
      await deleteCloudinaryAsset(settings.profile.avatar.publicId, "image");
    }
    if (
      patch.profile.resume?.publicId &&
      settings.profile?.resume?.publicId &&
      patch.profile.resume.publicId !== settings.profile.resume.publicId
    ) {
      await deleteCloudinaryAsset(settings.profile.resume.publicId, "raw");
    }
    settings.profile = {
      ...(settings.profile?.toObject ? settings.profile.toObject() : settings.profile || {}),
      ...patch.profile,
      ...(patch.profile.resume
        ? {
            resume: {
              ...(settings.profile?.resume?.toObject ? settings.profile.resume.toObject() : {}),
              ...patch.profile.resume,
              updatedAt: new Date(),
            },
          }
        : {}),
    };
  }
  if (patch.hero) {
    settings.hero = {
      ...(settings.hero?.toObject ? settings.hero.toObject() : settings.hero || {}),
      ...patch.hero,
    };
  }
  if (patch.socials) {
    settings.socials = {
      ...(settings.socials?.toObject ? settings.socials.toObject() : settings.socials || {}),
      ...patch.socials,
    };
  }
  if (patch.theme) {
    settings.theme = {
      ...(settings.theme?.toObject ? settings.theme.toObject() : settings.theme || {}),
      ...patch.theme,
    };
  }
  if (patch.animations) {
    settings.animations = {
      ...(settings.animations?.toObject ? settings.animations.toObject() : settings.animations || {}),
      ...patch.animations,
    };
  }
  if (Array.isArray(patch.sections)) {
    settings.sections = patch.sections;
  }
  if (Array.isArray(patch.navigation)) {
    settings.navigation = patch.navigation;
  }
  if (patch.footer) {
    settings.footer = {
      ...(settings.footer?.toObject ? settings.footer.toObject() : settings.footer || {}),
      ...patch.footer,
    };
  }
  if (patch.seo) {
    if (
      patch.seo.ogImage?.publicId &&
      settings.seo?.ogImage?.publicId &&
      patch.seo.ogImage.publicId !== settings.seo.ogImage.publicId
    ) {
      await deleteCloudinaryAsset(settings.seo.ogImage.publicId, "image");
    }
    settings.seo = {
      ...(settings.seo?.toObject ? settings.seo.toObject() : settings.seo || {}),
      ...patch.seo,
    };
  }
};

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettings();
  const obj = settings.toObject();
  // Never expose draft state publicly
  delete obj.draft;
  res.status(200).json(new ApiResponse(200, "Site settings retrieved", obj));
});

export const getAdminSettings = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettings();
  res.status(200).json(new ApiResponse(200, "Admin site settings retrieved", settings));
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  await applySettingsPatch(settings, req.body);
  settings.publishedAt = new Date();
  await settings.save();

  await logAudit(req, {
    action: "update",
    entity: "SiteSettings",
    entityId: settings._id,
    summary: `Updated live site settings (${Object.keys(req.body).join(", ")})`,
  });

  res.status(200).json(new ApiResponse(200, "Site settings published successfully", settings));
});

export const saveDraftSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  const existingDraft = settings.draft && typeof settings.draft === "object" ? settings.draft : {};
  settings.draft = { ...existingDraft, ...req.body, savedAt: new Date() };
  settings.markModified("draft");
  await settings.save();

  await logAudit(req, {
    action: "update",
    entity: "SiteSettingsDraft",
    entityId: settings._id,
    summary: `Saved draft changes (${Object.keys(req.body).join(", ")})`,
  });

  res.status(200).json(new ApiResponse(200, "Draft saved", settings));
});

export const publishDraftSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  if (settings.draft && typeof settings.draft === "object") {
    const draftCopy = { ...settings.draft };
    delete draftCopy.savedAt;
    await applySettingsPatch(settings, draftCopy);
    settings.draft = null;
    settings.publishedAt = new Date();
    await settings.save();

    await logAudit(req, {
      action: "publish",
      entity: "SiteSettings",
      entityId: settings._id,
      summary: "Published staged draft changes live",
    });
  }
  res.status(200).json(new ApiResponse(200, "Draft published live", settings));
});

export const discardDraftSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  settings.draft = null;
  await settings.save();

  await logAudit(req, {
    action: "discard",
    entity: "SiteSettingsDraft",
    entityId: settings._id,
    summary: "Discarded unpublished draft changes",
  });

  res.status(200).json(new ApiResponse(200, "Draft discarded", settings));
});
