export const TASK_STATUS = ['TODO', 'ON_PROGRESS', 'DONE', 'ARCHIVED'] as const;
export type TaskStatus = (typeof TASK_STATUS)[number];

export class Task {
  Id!: number;
  title!: string;
  description!: string;
  status!: TaskStatus;
  ownerId!: number;
  createdAt!: number;
  updatedAt!: number;
  isDeleted!: boolean;

  constructor(id: number, title: string, description: string) {
    const timestamp = Date.now();

    this.Id = id;
    this.title = title;
    this.description = description;
    this.ownerId = 1;
    this.status = 'TODO';
    this.isDeleted = false;
    this.createdAt = timestamp;
    this.updatedAt = timestamp;
  }
}
