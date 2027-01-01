import { HelpArticle } from '@discord/core';
import { helpArticle } from '@/shared/lib/helpArticle';

export const getBirthdayArticle = () => helpArticle(HelpArticle.Birthday);
export const getRestrictedSpacesArticle = () => helpArticle(HelpArticle.AgeRestrictedContent);
export const getAgeCheckArticle = () => helpArticle(HelpArticle.AgeChecks);
