export const FIFTEEN_MINUTES = 15 * 60 * 1000;
export const ONE_HOUR = 60 * 60 * 1000;

interface TagResult {
  name: string;
  confidence: number;
}

const VALID_CAT_TAGS = ['cat', 'kitten', 'cats', 'kitty', 'kitties'];
const VALID_DOG_TAGS = ['dog', 'puppy', 'dogs', 'puppies'];
const IGNORED_TAGS = ['cat furniture'];

const hasValidTag = (tagResults: TagResult[], validTags: string[]): boolean =>
  tagResults.some((tag) => {
    const name = tag.name.toLowerCase();

    if (IGNORED_TAGS.includes(name)) return false;
    if (tag.confidence <= 0.5) return false;

    const words = name.split(' ');
    return words.some((word) => validTags.includes(word));
  });

export const isValidCat = (tagResults: TagResult[]): boolean =>
  hasValidTag(tagResults, VALID_CAT_TAGS);

export const isValidDog = (tagResults: TagResult[]): boolean =>
  hasValidTag(tagResults, VALID_DOG_TAGS);

interface CategoryAnalysis {
  category: string;
  severity: number;
}

export const isNSFW = (categoriesAnalysis: CategoryAnalysis[]): boolean =>
  categoriesAnalysis.some((analysis) => analysis.severity > 2);
