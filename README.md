# Backend Refactor Notes

This is a refactor of the `backend/` folder from `Mern-Ecommerce-Project`.
Same routes, same request/response shapes for the client, same dependencies —
the goal was to remove duplication and fix real bugs, not to redesign the API.

## Setup

```bash
npm install
cp .env.sample .env   # fill in your values
npm run dev
```

## What changed architecturally

- **`ApiError` / `ApiResponse` / `asyncHandler`** (`src/utilities/`) replace the
  repeated `try { ... } catch (exception) { next(exception) }` in every
  controller method and the hand-rolled `{ data, message, status, options }`
  object built in every response. Controllers are now just business logic.
- **`BaseService` / `BaseController`** (`src/utilities/`) — `category`,
  `brand`, and `banner` were ~90% identical copy-pasted CRUD (same
  `totalCount` / `listAllData` / `getDataById` / `updateXById` /
  `deleteXById` / pagination / keyword search, three times over). They now
  extend shared base classes and only implement what's actually different:
  their create/update transforms and, for category/brand, a `detailBySlug`
  endpoint.
- **`src/config/env.js`** loads `dotenv` exactly once (imported first in
  `index.js`) instead of every file calling `dotenv.config()` independently,
  and fails fast with a clear message if a required var is missing.
- **`src/config/dbConfig.js`** now exports `connectDb()`, awaited in
  `index.js` before the server starts listening — previously the DB
  connection was an unawaited side effect of importing the file, so the
  server could start accepting requests before Mongo was actually connected.
- **`src/middlewares/errorHandlerMiddleware.js`** — extracted out of
  `expressConfig.js` and rewritten around `ApiError`'s clearly-named
  `httpCode`/`errorCode` fields (the original threw `{ status, statusCode }`
  where `status` held the numeric HTTP code and `statusCode` held the string
  label — backwards from what the names suggest).
- **`src/config/socketConfig.js`** — Socket.IO setup extracted out of
  `index.js`, which previously mixed server bootstrap, socket wiring, and env
  loading in one file.

## Bugs fixed

1. **`authMiddleware.refreshToken`** — the original called `next(error)` for
   a missing refresh token without `return`ing, so execution fell through to
   `jwt.verify(null)` and could call `next()` a second time with a different
   error.
2. **`categoryModel` / `brandModel` / `productModel`** — `unqiue: true`
   (typo). Mongoose silently ignores unrecognized schema options, so
   uniqueness on `title`/`slug` was never actually enforced. Fixed to
   `unique: true`.
3. **`requestValidatorMiddleware.bodyValidator`** — computed Joi's
   validated/defaulted data into a local variable but never assigned it back
   to `req.body`, so Joi defaults (e.g. `status` defaulting to `"inactive"`)
   never actually reached the controller.
4. **`productService.getProductsBySeller`** — filtered by `{ sellerId, ... }`
   but the schema field is `seller`, so this endpoint never matched any
   product. Fixed to filter by `seller`.
5. **`orderController.viewAllCartItems`** — checked
   `if (loggedInUser === "customer")`, comparing a user *object* to a string,
   which is always `false`. Every role, including plain customers, ended up
   seeing every buyer's cart. Fixed to `loggedInUser.role === "customer"`.
6. **`orderService.getAllOrders`** — built the aggregation as
   `$match: { filter }`, which nests the filter under a literal key named
   `"filter"` instead of using it as match criteria, so the query never
   actually filtered by buyer. Fixed to `$match: filter`.
7. **`orderService.createTransactionSvc`** — never set the transaction's
   order-reference field, so transactions were created with no link back to
   the order they paid for. Fixed to set it explicitly, and renamed the field
   from `orderID` to `orderId` for consistency with every other model.
8. **Checkout tax math** — `tax = (subtotal - discount * 100) * 1.13`
   charges *113%* VAT (more than double the taxable amount) instead of the
   evident intent of 13% VAT. Fixed to `taxableAmount * 0.13`.
9. **`multipartParserMiddleware`** — multer's disk storage wrote to
   `./public`, which is git-ignored and therefore doesn't exist on a fresh
   clone; the first image upload would fail with `ENOENT`. `expressConfig.js`
   now creates the directory on boot if missing. Also fixed a doc-upload
   extension typo (`"xslx"` → `"xlsx"`) and made uploaded filenames
   timestamp-prefixed so two uploads with the same original filename don't
   overwrite each other.
10. **`reviewService`** — `reviewBy` is `required` on the model but the
    original transform never set it from the logged-in user (every other
    module in the project does this), so review creation only worked if the
    client manually included `reviewBy` in the request body. Fixed to set it
    from `req.loggedInUser._id`, matching the convention used everywhere
    else.
11. **`reviewRouter`** — the slug-lookup route was defined as
    `/:slug/:bg-slug` (two path params), but the controller only ever read
    `req.params.slug`, so the route was unreachable as authored. Fixed to
    `/by-slug/:slug`.
12. **`reviewController`** — returned HTTP 404 when a product simply had no
    reviews yet, which isn't an error condition. Fixed to return 200 with an
    empty result.
13. **`mailService.sendEmail`** — accepted an `attachments` parameter but
    never passed it through to `nodemailer`. Fixed.
14. **`package.json`** — the `dev` script uses `nodemon`, but it wasn't
    declared anywhere in `package.json`, so it only worked if you happened to
    have it installed globally. Added as a `devDependency`.

## What's intentionally unchanged

All route paths, request bodies, and response shapes are the same as the
original so this is a drop-in replacement for any existing frontend client —
except for the two literally-unreachable routes above (banner/brand/category
CRUD paths, `/all-admin`, etc. are untouched). `.env.sample` gained one
variable (`SMTP_FROM`) that `mailService.js` was already reading from
`process.env` without it ever being documented.
