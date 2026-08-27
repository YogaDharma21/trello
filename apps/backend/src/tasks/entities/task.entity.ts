import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export const TASK_STATUS = ['TODO', 'ON_PROGRESS', 'DONE', 'ARCHIVED'] as const;
export type TaskStatus = (typeof TASK_STATUS)[number];

@Entity()
export class Task {
  @PrimaryGeneratedColumn({ name: 'id' })
  Id: number;

  @Column({ type: 'varchar', length: '20', nullable: false })
  title: string;

  @Column({ type: 'varchar', length: '255', nullable: false })
  description: string;

  @Column({ type: 'enum', enum: TASK_STATUS, default: 'TODO' })
  status: TaskStatus;

  @Column({ type: 'bigint', nullable: false })
  ownerId: number;

  @Column({ type: 'bigint', nullable: false })
  createdAt: number;

  @Column({ type: 'bigint', nullable: false })
  updatedAt: number;

  @Column({ type: 'boolean', default: false })
  isDeleted: boolean;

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
