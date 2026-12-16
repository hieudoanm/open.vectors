# vectors — Product Specification

Product strategy · Requirements · Architecture · Data model · API · Delivery
roadmap

> This document is the product-strategy source. The normative implementation
> set is [`00`–`12`](#normative-documents). Where this document and the
> numbered documents disagree on implementation detail, the numbered
> documents govern.

## Normative documents

| #   | Document                                                 | Governs                                                 |
| --- | -------------------------------------------------------- | ------------------------------------------------------- |
| 00  | [`00-overview.md`](00-overview.md)                       | Product vision and scope                                |
| 01  | [`01-requirements.md`](01-requirements.md)               | Functional/non-functional requirements (`FR-`, `NFR-`)  |
| 02  | [`02-features.md`](02-features.md)                       | User-visible behaviour                                  |
| 03  | [`03-user-stories.md`](03-user-stories.md)               | User goals and acceptance scenarios                     |
| 04  | [`04-architecture.md`](04-architecture.md)               | Pipeline stages, crate boundaries, data flow            |
| 05  | [`05-data-model.md`](05-data-model.md)                   | Stage types: Raster → VectorImage → SVG                 |
| 06  | [`06-api-specification.md`](06-api-specification.md)     | CLI contract, HTTP API, MCP tools                       |
| 07  | [`07-ui-ux-design.md`](07-ui-ux-design.md)               | Landing site, in-browser converter, extension UX        |
| 08  | [`08-tech-stack.md`](08-tech-stack.md)                   | Allowed technologies and dependency policy              |
| 09  | [`09-testing-strategy.md`](09-testing-strategy.md)       | Test layers, golden images, eval harness                |
| 10  | [`10-implementation-plan.md`](10-implementation-plan.md) | Phased delivery plan                                    |
| 11  | [`11-deployment.md`](11-deployment.md)                   | CI, releases, container, GitHub Pages                   |
| 12  | [`12-operations.md`](12-operations.md)                   | Operations: debugging, quality gates, known sharp edges |

## Supplementary documents

| Document                             | Covers                                                     |
| ------------------------------------ | ---------------------------------------------------------- |
| [`ROADMAP.md`](ROADMAP.md)           | Stage-by-stage status and next accuracy work               |
| [`PACKAGING.md`](PACKAGING.md)       | Release asset naming and packaging rules                   |
| [`DOWNLOADS.md`](DOWNLOADS.md)       | Per-platform install instructions                          |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Contributor workflow                                       |
| [`svg-maps/`](svg-maps/README.md)    | Imported svg.maps atlas specification and operations notes |
