import { Schema, model, models } from "mongoose";

/**
 * Admin-editable content blocks keyed by name: homepage, settings, collections, faq,
 * size-guides, shipping, page-privacy-policy, page-terms-and-conditions.
 * (Covers HomepageContent / PageContent / WebsiteSettings / SizeGuide / FAQ / DropCampaign.)
 */
const ContentSchema = new Schema({ key: { type: String, required: true, unique: true }, data: { type: Schema.Types.Mixed, required: true } }, { timestamps: true, minimize: false });
export const ContentModel = models.Content || model("Content", ContentSchema);
