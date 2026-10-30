import { Injectable, NotFoundException, ConflictException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JobCategory } from './job-category.entity.js';

@Injectable()
export class CategoriesService implements OnModuleInit {
  constructor(
    @InjectRepository(JobCategory)
    private readonly categoryRepository: Repository<JobCategory>,
  ) {}

  async onModuleInit() {
    await this.seedCategories();
  }

  private async seedCategories() {
    const DEFAULT_CATEGORIES = [
      { name: 'Software & Cloud Engineering', slug: 'software-cloud-engineering', icon: 'Code', description: 'Full-stack, backend, frontend, cloud infrastructure, and DevOps engineering roles across US tech hubs.' },
      { name: 'AI, Machine Learning & Data', slug: 'ai-ml-data-science', icon: 'Cpu', description: 'LLMs, generative AI, machine learning engineering, data science, and analytics.' },
      { name: 'Product Management & Design', slug: 'product-management-design', icon: 'Palette', description: 'Technical product managers, UI/UX designers, design system engineers, and user researchers.' },
      { name: 'Sales & Business Development', slug: 'sales-and-business-development', icon: 'TrendingUp', description: 'Enterprise account executives, B2B sales development, partnerships, and revenue growth.' },
      { name: 'Digital Marketing & Growth', slug: 'digital-marketing', icon: 'Megaphone', description: 'Performance marketing, demand generation, product marketing, SEO, and developer relations.' },
      { name: 'Finance, FinTech & Accounting', slug: 'finance-fintech-accounting', icon: 'DollarSign', description: 'Corporate finance, FinTech operations, financial analysis, FP&A, and public accounting.' },
      { name: 'Banking & Financial Services', slug: 'banking-and-financial-services', icon: 'Building', description: 'Investment banking, commercial lending, risk management, compliance, and wealth advisory.' },
      { name: 'Healthcare & HealthTech', slug: 'healthcare-and-healthtech', icon: 'HeartPulse', description: 'Clinical informatics, biotech, healthcare SaaS, telehealth engineering, and nursing.' },
      { name: 'Customer Support & Success', slug: 'customer-support-and-success', icon: 'Headphones', description: 'Customer success managers, technical tier 2/3 support, client onboarding, and CX operations.' },
      { name: 'Human Resources & Talent Acquisition', slug: 'human-resources-hr', icon: 'Users', description: 'Tech recruiters, people ops, compensation specialists, and talent acquisition partners.' },
      { name: 'Hardware & Systems Engineering', slug: 'hardware-and-systems-engineering', icon: 'Wrench', description: 'Mechanical engineering, robotics, firmware, electrical systems, and embedded IoT.' },
      { name: 'Civil & Architectural Engineering', slug: 'civil-and-architectural-engineering', icon: 'Compass', description: 'Civil engineering, structural design, CAD modeling, and green infrastructure.' },
      { name: 'E-Commerce & Supply Chain', slug: 'retail-and-ecommerce', icon: 'ShoppingCart', description: 'DTC e-commerce, Amazon/Shopify operations, global logistics, and supply chain management.' },
      { name: 'Education & EdTech', slug: 'education-and-edtech', icon: 'GraduationCap', description: 'Curriculum development, instructional design, corporate training, and EdTech platforms.' },
      { name: 'Legal, Privacy & Compliance', slug: 'legal-and-compliance', icon: 'ShieldCheck', description: 'In-house corporate counsel, regulatory compliance, IP patents, and AI ethics.' },
      { name: 'Remote & Distributed Work', slug: 'work-from-home-remote', icon: 'Laptop', description: 'Full-time 100% remote positions eligible for US employees across all states.' },
    ];

    try {
      for (const cat of DEFAULT_CATEGORIES) {
        const exists = await this.categoryRepository.findOne({
          where: [{ slug: cat.slug }, { name: cat.name }],
        });
        if (!exists) {
          const item = this.categoryRepository.create(cat);
          await this.categoryRepository.save(item);
        }
      }
    } catch (err) {
      console.warn('Notice: Categories seed completed with notice (safe to ignore):', err);
    }
  }

  async findAll(): Promise<any[]> {
    const categories = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoin('category.jobs', 'job')
      .select([
        'category.id',
        'category.name',
        'category.slug',
        'category.icon',
        'category.description',
      ])
      .addSelect('COUNT(job.id)', 'jobCount')
      .groupBy('category.id')
      .orderBy('category.name', 'ASC')
      .getRawAndEntities();

    return categories.entities.map((cat, idx) => ({
      ...cat,
      jobCount: parseInt(categories.raw[idx]?.jobCount || '0', 10),
    }));
  }

  async findBySlug(slug: string): Promise<JobCategory> {
    const category = await this.categoryRepository.findOne({ where: { slug } });
    if (!category) {
      throw new NotFoundException(`Category with slug '${slug}' not found`);
    }
    return category;
  }

  async create(data: { name: string; slug?: string; icon?: string; description?: string }): Promise<JobCategory> {
    const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    
    const existing = await this.categoryRepository.findOne({
      where: [{ name: data.name }, { slug }],
    });
    if (existing) {
      throw new ConflictException('Category with this name or slug already exists');
    }

    const category = this.categoryRepository.create({
      name: data.name,
      slug,
      icon: data.icon,
      description: data.description,
    });

    return this.categoryRepository.save(category);
  }

  async update(id: string, data: Partial<{ name: string; slug: string; icon: string; description: string }>): Promise<JobCategory> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (data.name && !data.slug) {
      data.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }

    Object.assign(category, data);
    return this.categoryRepository.save(category);
  }

  async remove(id: string): Promise<{ success: boolean }> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    await this.categoryRepository.remove(category);
    return { success: true };
  }
}
