import {Column, Entity, PrimaryGeneratedColumn, Unique} from 'typeorm'

@Entity('products')
@Unique(['sku'])
@Unique(['normalizedName'])
export class Product {
  @PrimaryGeneratedColumn({type: 'integer'})
  id!: number

  @Column({type: 'text'})
  sku!: string

  @Column({type: 'text'})
  name!: string

  @Column({type: 'text', name: 'normalized_name'})
  normalizedName!: string
}
