# Haddad Build

Kitchens, bathrooms and whole homes, measured twice and built once — since 1998.

**Live demo:** [English](https://naderdweik.github.io/haddad-build/) · [العربية](https://naderdweik.github.io/haddad-build/ar/)

> **Concept project.** Haddad Build is a fictional business, not a real client. This site was designed and built as a portfolio piece by Nibnee.

![Haddad Build, English version](screenshots/en.webp)

<details>
<summary>Arabic version</summary>

![Haddad Build, Arabic version](screenshots/ar.webp)

</details>

## The brief (fictional)

A trusted family contractor that won most of its work by word of mouth, but lost online leads to cheaper competitors because people could not tell what a job would cost or see the quality of past work.

## The solution

An architectural, blueprint-styled site with an instant quote estimator that gives an honest price range in seconds, and a before/after project gallery that shows the craft.

## Features

- Instant quote estimator with live JOD range
- Before / after comparison slider on every project
- Filterable project gallery by category
- Site-visit request with a formatted summary
- Blueprint drawings that animate in
- Full Arabic RTL version
- Saved estimates with load, print and remove
- Site photo attachments with previews

## Pages

Home · Projects · Services · Get a quote

## Built with

- [Astro](https://astro.build) and TypeScript
- English (`/`) and right-to-left Arabic (`/ar`)

## Run it locally

Needs Node 22.12 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static build in dist/
```

## Code layout

- `src/site/`: the website itself: page sections, content in both languages, and artwork
- `src/layouts/Shell.astro`: HTML shell, photo credits and language switch
- `src/pages/`: the English and Arabic routes

Photos are from [Unsplash](https://unsplash.com), loaded from its CDN, with photographers credited in the site footer.
