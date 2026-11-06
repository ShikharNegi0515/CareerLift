import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Public } from '../modules/auth/public.decorator.js';
import { Job, JobStatus } from '../modules/jobs/job.entity.js';
import { Company } from '../modules/companies/company.entity.js';
import { BlogPost, BlogPostStatus } from '../modules/blog/blog-post.entity.js';

@Controller()
export class SitemapController {
  constructor(
    @InjectRepository(Job)
    private readonly jobRepo: Repository<Job>,
    @InjectRepository(Company)
    private readonly companyRepo: Repository<Company>,
    @InjectRepository(BlogPost)
    private readonly blogRepo: Repository<BlogPost>,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Get('sitemap.xml')
  async getSitemapXml(@Res() res: Response) {
    const frontendUrl = (this.configService.get<string>('FRONTEND_URL') || 'https://careerlift.com').replace(/\/$/, '');

    // Fetch published jobs
    const jobs = await this.jobRepo.find({
      where: { status: JobStatus.PUBLISHED },
      select: { slug: true, id: true, updatedAt: true },
      order: { updatedAt: 'DESC' },
      take: 5000,
    });

    // Fetch companies
    const companies = await this.companyRepo.find({
      select: { slug: true, id: true, updatedAt: true },
      order: { updatedAt: 'DESC' },
      take: 1000,
    });

    // Fetch published blog posts
    const blogs = await this.blogRepo.find({
      where: { status: BlogPostStatus.PUBLISHED },
      select: { slug: true, id: true, updatedAt: true },
      order: { updatedAt: 'DESC' },
      take: 1000,
    });

    const now = new Date().toISOString();

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Core Static Landing Pages -->
  <url>
    <loc>${frontendUrl}/</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${frontendUrl}/jobs</loc>
    <lastmod>${now}</lastmod>
    <changefreq>hourly</changefreq>
    <priority>0.95</priority>
  </url>
  <url>
    <loc>${frontendUrl}/salaries</loc>
    <lastmod>${now}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.90</priority>
  </url>
  <url>
    <loc>${frontendUrl}/companies</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>
  </url>
  <url>
    <loc>${frontendUrl}/blog</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.80</priority>
  </url>
  <url>
    <loc>${frontendUrl}/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.70</priority>
  </url>
  <url>
    <loc>${frontendUrl}/contact</loc>
    <changefreq>monthly</changefreq>
    <priority>0.60</priority>
  </url>
  <url>
    <loc>${frontendUrl}/terms</loc>
    <changefreq>yearly</changefreq>
    <priority>0.30</priority>
  </url>
  <url>
    <loc>${frontendUrl}/privacy</loc>
    <changefreq>yearly</changefreq>
    <priority>0.30</priority>
  </url>
`;

    // Dynamic Live Jobs for Instant Google for Jobs Indexing
    for (const job of jobs) {
      const jobUrl = `${frontendUrl}/jobs/${job.slug || job.id}`;
      const lastMod = job.updatedAt ? new Date(job.updatedAt).toISOString() : now;
      xml += `  <url>
    <loc>${jobUrl}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>
  </url>\n`;
    }

    // Dynamic Companies
    for (const comp of companies) {
      const compUrl = `${frontendUrl}/companies/${comp.slug || comp.id}`;
      const lastMod = comp.updatedAt ? new Date(comp.updatedAt).toISOString() : now;
      xml += `  <url>
    <loc>${compUrl}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>\n`;
    }

    // Dynamic Blog Posts
    for (const post of blogs) {
      const blogUrl = `${frontendUrl}/blog/${post.slug || post.id}`;
      const lastMod = post.updatedAt ? new Date(post.updatedAt).toISOString() : now;
      xml += `  <url>
    <loc>${blogUrl}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>\n`;
    }

    xml += `</urlset>`;

    res.set('Content-Type', 'text/xml');
    res.send(xml);
  }
}
