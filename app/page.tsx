'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, type Variants } from 'framer-motion'
import { ArrowRight, CheckCircle, Star, Users, Clock, Shield, MessageSquare } from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { LinkButton } from '@/components/link-button'
import { Badge } from '@/components/ui/badge'

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'FAQ', href: '#faq' },
]

export default function Home() {
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 100 },
    },
  }

  return (
    <main className="min-h-screen bg-background overflow-hidden">
      {/* Background Gradient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl opacity-20" />
      </div>

      {/* Navbar */}
      <Navbar links={navLinks} logo="LegalEase" showAuth={true} />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 container mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl mx-auto text-center"
        >
          <motion.div variants={itemVariants}>
            <Badge variant="default" className="mb-4 justify-center w-full md:w-auto">
              ✨ Premium Legal Services Platform
            </Badge>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance leading-tight"
          >
            Connect with Top Lawyers,
            <span className="bg-linear-to-r from-accent via-accent-light to-accent bg-clip-text text-transparent">
              {' '}Effortlessly
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-lg md:text-xl text-muted max-w-2xl mx-auto mb-8 text-balance"
          >
            LegalEase connects you with experienced lawyers for personalized legal consultation. Book appointments, manage your cases, and get expert advice—all in one platform.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-col md:flex-row items-center justify-center gap-4 mb-12"
          >
            <LinkButton variant="primary" size="lg" href="/register">
              Get Started Free <ArrowRight className="ml-2 w-4 h-4" />
            </LinkButton>
            <LinkButton variant="outline" size="lg" href="#features">
              Explore Features
            </LinkButton>
          </motion.div>

          {/* Hero Image */}
          <motion.div
            variants={itemVariants}
            className="relative"
          >
            <div className="absolute inset-0 bg-linear-to-r from-accent via-accent-light to-accent rounded-2xl blur-2xl opacity-20" />
            <div className="relative bg-linear-to-b from-surface to-card border border-border rounded-2xl p-1 overflow-hidden">
              <div className="bg-card rounded-xl p-8 h-64 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-linear-to-r from-accent via-accent-light to-accent opacity-20 flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-accent" />
                  </div>
                  <p className="text-muted">Dashboard Preview</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 max-w-4xl mx-auto"
        >
          {[
            { label: 'Lawyers', value: '500+' },
            { label: 'Clients Served', value: '10K+' },
            { label: 'Cases Resolved', value: '95%' },
          ].map((stat, i) => (
            <motion.div key={i} variants={itemVariants} className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-accent mb-2">{stat.value}</p>
              <p className="text-muted">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 container mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Powerful Features for Modern Legal Practice
            </h2>
            <p className="text-lg text-muted">Everything you need to manage your legal matters efficiently</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: <Clock className="w-6 h-6" />,
                title: 'Easy Appointment Booking',
                description: 'Schedule consultations with lawyers instantly. No more back-and-forth emails.',
              },
              {
                icon: <Shield className="w-6 h-6" />,
                title: 'Secure & Private',
                description: 'Your legal matters are protected with enterprise-grade security and encryption.',
              },
              {
                icon: <Users className="w-6 h-6" />,
                title: 'Expert Lawyers',
                description: 'Access verified lawyers across multiple practice areas and specializations.',
              },
              {
                icon: <MessageSquare className="w-6 h-6" />,
                title: 'Direct Communication',
                description: 'Message your lawyer directly and keep all conversations in one place.',
              },
              {
                icon: <Star className="w-6 h-6" />,
                title: 'Transparent Ratings',
                description: 'See verified reviews and ratings from real clients before booking.',
              },
              {
                icon: <CheckCircle className="w-6 h-6" />,
                title: 'Case Management',
                description: 'Track the progress of your case with real-time updates and notifications.',
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                variants={itemVariants}
                className="card-interactive group"
              >
                <div className="text-accent mb-4 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 container mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Simple 3-Step Process
            </h2>
            <p className="text-lg text-muted">Get legal help in minutes, not weeks</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Search & Browse', description: 'Find the perfect lawyer based on expertise, ratings, and availability.' },
              { step: '02', title: 'Book Appointment', description: 'Choose your preferred time slot and confirm your booking instantly.' },
              { step: '03', title: 'Get Legal Help', description: 'Meet with your lawyer and resolve your legal matters confidently.' },
            ].map((item, i) => (
              <motion.div key={i} variants={itemVariants}>
                <div className="card-base">
                  <div className="text-4xl font-bold text-accent mb-4 opacity-50">{item.step}</div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-muted">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-4 container mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Trusted by Clients Worldwide
            </h2>
            <p className="text-lg text-muted">Real stories from real people</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { author: 'Sarah Johnson', title: 'Startup Founder', testimonial: 'LegalEase helped me navigate incorporation effortlessly. The lawyers are professional and responsive!' },
              { author: 'Michael Chen', title: 'Small Business Owner', testimonial: 'Best platform for affordable legal consultation. Worth every penny!' },
              { author: 'Emily Davis', title: 'Property Owner', testimonial: 'Found an excellent real estate lawyer through LegalEase. Highly recommended!' },
              { author: 'James Wilson', title: 'Entrepreneur', testimonial: 'The appointment booking system is seamless. No more scheduling nightmares!' },
            ].map((item, i) => (
              <motion.div key={i} variants={itemVariants} className="card-interactive">
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-warning text-warning" />
                  ))}
                </div>
                <p className="text-foreground mb-4">{`"${item.testimonial}"`}</p>
                <p className="font-semibold text-foreground">{item.author}</p>
                <p className="text-sm text-muted">{item.title}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 px-4 container mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-2xl mx-auto"
        >
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Frequently Asked Questions
            </h2>
          </motion.div>

          <div className="space-y-4">
            {[
              { q: 'How do I book an appointment?', a: 'Browse our lawyer directory, select a lawyer, and choose your preferred time slot. Confirm your booking and you\'re all set!' },
              { q: 'Is my information secure?', a: 'Yes, we use enterprise-grade encryption to protect all your personal and legal information.' },
              { q: 'Can I cancel my appointment?', a: 'You can cancel appointments up to 24 hours before the scheduled time for a full refund.' },
              { q: 'What payment methods do you accept?', a: 'We accept all major credit cards, debit cards, and digital payment methods.' },
            ].map((item, i) => (
              <motion.div key={i} variants={itemVariants} className="card-base">
                <h3 className="font-semibold text-foreground mb-2">{item.q}</h3>
                <p className="text-muted text-sm">{item.a}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 container mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-3xl mx-auto text-center card-base"
        >
          <motion.h2 variants={itemVariants} className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Ready to Connect with Your Lawyer?
          </motion.h2>
          <motion.p variants={itemVariants} className="text-lg text-muted mb-8">
            Join thousands of clients getting expert legal help through LegalEase.
          </motion.p>
          <motion.div variants={itemVariants}>
            <LinkButton variant="primary" size="lg" href="/register">
              Get Started Free Today <ArrowRight className="ml-2 w-4 h-4" />
            </LinkButton>
          </motion.div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4 container mx-auto mt-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="font-semibold text-foreground mb-4">Product</h3>
            <ul className="space-y-2 text-sm text-muted">
              <li><Link href="#" className="hover:text-foreground transition-smooth">Features</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-smooth">Pricing</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-smooth">Security</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-muted">
              <li><Link href="#" className="hover:text-foreground transition-smooth">About</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-smooth">Blog</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-smooth">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-4">Legal</h3>
            <ul className="space-y-2 text-sm text-muted">
              <li><Link href="#" className="hover:text-foreground transition-smooth">Privacy</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-smooth">Terms</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-smooth">Cookies</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-4">Social</h3>
            <ul className="space-y-2 text-sm text-muted">
              <li><Link href="#" className="hover:text-foreground transition-smooth">Twitter</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-smooth">LinkedIn</Link></li>
              <li><Link href="#" className="hover:text-foreground transition-smooth">GitHub</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between">
          <p className="text-sm text-muted">© 2024 LegalEase. All rights reserved.</p>
          <p className="text-sm text-muted mt-4 md:mt-0">Made with ❤️ for legal professionals</p>
        </div>
      </footer>
    </main>
  )
}
