import { Client } from '@notionhq/client';
import {
  ThemeProperties,
  TimeBlockProperties,
  ThemeBlockAssignmentProperties,
  TaskProperties,
} from '../types';

export class NotionService {
  private client: Client;

  constructor(accessToken: string) {
    this.client = new Client({ auth: accessToken });
  }

  /**
   * Find or create a Theme by name
   */
  async ensureTheme(
    databaseId: string,
    props: ThemeProperties
  ): Promise<string> {
    // Search for existing theme
    const response = await this.client.databases.query({
      database_id: databaseId,
      filter: {
        property: 'Name',
        title: {
          equals: props.Name,
        },
      },
    });

    if (response.results.length > 0) {
      return response.results[0].id;
    }

    // Create new theme
    const page = await this.client.pages.create({
      parent: { database_id: databaseId },
      properties: {
        Name: {
          title: [{ text: { content: props.Name } }],
        },
        ...(props.Notes && {
          Notes: {
            rich_text: [{ text: { content: props.Notes } }],
          },
        }),
      },
    });

    return page.id;
  }

  /**
   * Find or create a Time Block by name
   */
  async ensureTimeBlock(
    databaseId: string,
    props: TimeBlockProperties
  ): Promise<string> {
    // Search for existing time block
    const response = await this.client.databases.query({
      database_id: databaseId,
      filter: {
        property: 'Name',
        title: {
          equals: props.Name,
        },
      },
    });

    if (response.results.length > 0) {
      return response.results[0].id;
    }

    // Create new time block
    const page = await this.client.pages.create({
      parent: { database_id: databaseId },
      properties: {
        Name: {
          title: [{ text: { content: props.Name } }],
        },
        Recurring: {
          rich_text: [{ text: { content: props.Recurring } }],
        },
      },
    });

    return page.id;
  }

  /**
   * Find or create a ThemeBlockAssignment
   */
  async ensureThemeBlockAssignment(
    databaseId: string,
    themeId: string,
    timeBlockId: string,
    props: ThemeBlockAssignmentProperties
  ): Promise<string> {
    // Search for existing assignment
    const response = await this.client.databases.query({
      database_id: databaseId,
      filter: {
        and: [
          {
            property: 'Theme',
            relation: {
              contains: themeId,
            },
          },
          {
            property: 'Time Block',
            relation: {
              contains: timeBlockId,
            },
          },
        ],
      },
    });

    if (response.results.length > 0) {
      return response.results[0].id;
    }

    // Create new assignment
    const page = await this.client.pages.create({
      parent: { database_id: databaseId },
      properties: {
        Theme: {
          relation: [{ id: themeId }],
        },
        'Time Block': {
          relation: [{ id: timeBlockId }],
        },
        Position: {
          number: props.Position,
        },
      },
    });

    return page.id;
  }

  /**
   * Create a Task
   */
  async createTask(
    databaseId: string,
    props: TaskProperties,
    themeId?: string,
    timeBlockId?: string
  ): Promise<string> {
    const properties: any = {
      Name: {
        title: [{ text: { content: props.Name } }],
      },
      Status: {
        select: { name: props.Status },
      },
    };

    if (themeId) {
      properties.Theme = {
        relation: [{ id: themeId }],
      };
    }

    if (timeBlockId) {
      properties['Time Block'] = {
        relation: [{ id: timeBlockId }],
      };
    }

    if (props['Due Date']) {
      properties['Due Date'] = {
        date: { start: props['Due Date'] },
      };
    }

    const page = await this.client.pages.create({
      parent: { database_id: databaseId },
      properties,
    });

    return page.id;
  }

  /**
   * Get the count of assignments for a time block
   */
  async getTimeBlockAssignmentCount(
    assignmentsDbId: string,
    timeBlockId: string
  ): Promise<number> {
    const response = await this.client.databases.query({
      database_id: assignmentsDbId,
      filter: {
        property: 'Time Block',
        relation: {
          contains: timeBlockId,
        },
      },
    });

    return response.results.length;
  }
}
