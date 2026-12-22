# Launch checklist

- [ ] Revoke exposed credentials. Confirm Git and the new hosting project contain no embedded tokens or old database URLs.
- [ ] Check the production project reference, domain, Auth redirects and email sender. Keep preview credentials separate.
- [ ] Apply reviewed migrations to the correct project. Confirm that anonymous API clients cannot read orders or customers.
- [ ] Run the seed, review real product labels, claims, ingredients, allergens, prices, images, stock, shipping fees, policies and support contacts. Confirm the displayed shipping totals in checkout.
- [ ] Run `npm run lint`, `npm test`, `npm run build` and `npm start`. Test the homepage, products and mobile checkout against the new database.
- [ ] Test registration, confirmation, password login, email link login and logout. Check a customer is denied admin access and a designated admin can manage inventory.
- [ ] Place a controlled cash-on-delivery order. Check stock, owner-only receipt access and order history. Test wallets separately if enabled.
- [ ] Configure backups and monitoring. Review provider logs for unexpected errors. Confirm pending order handling and support procedures.
- [ ] Check HTTPS on the production domain, then switch traffic. Retain a rollback path until verification is complete.
