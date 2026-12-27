import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { isNSFW, isValidCat, isValidDog } from '../util/index.js';

@Injectable()
export class ModerationService {
  async validateContentSafety(buffer: Buffer) {
    let response: Response;

    try {
      response = await fetch(
        `${process.env.AZURE_CONTENT_SAFETY_ENDPOINT}contentsafety/image:analyze?api-version=2024-09-01`,
        {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key':
              process.env.AZURE_CONTENT_SAFETY_KEY ?? '',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            image: { content: buffer.toString('base64') },
          }),
        },
      );
    } catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;

      console.error('Azure Content Safety unreachable:', error);
      throw new ServiceUnavailableException(
        'Image validation is unavailable, please try again later',
      );
    }

    if (!response.ok) {
      console.error('Azure Content Safety error:', response.status);
      throw new ServiceUnavailableException(
        'Image validation is unavailable, please try again later',
      );
    }

    const data = await response.json();
    const categoriesAnalysis = data.categoriesAnalysis;

    return !isNSFW(categoriesAnalysis);
  }

  async validateImage(buffer: Buffer, contentType: string) {
    let response: Response;

    try {
      response = await fetch(
        `${process.env.AZURE_VISION_ENDPOINT}computervision/imageanalysis:analyze?api-version=2024-02-01&features=tags`,
        {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': process.env.AZURE_VISION_KEY ?? '',
            'Content-Type': contentType,
          },
          body: new Uint8Array(buffer),
        },
      );
    } catch (error) {
      console.error('Azure Vision unreachable:', error);
      throw new ServiceUnavailableException(
        'Image validation is unavailable, please try again later',
      );
    }

    if (!response.ok) {
      console.error('Azure Vision error:', response.status);
      throw new ServiceUnavailableException(
        'Image validation is unavailable, please try again later',
      );
    }

    const data = await response.json();
    const tagResults = data.tagsResult.values;

    return isValidCat(tagResults) || isValidDog(tagResults);
  }
}
