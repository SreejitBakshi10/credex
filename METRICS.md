# Metrics

The North Star metric is qualified monthly savings discovered. That is the sum of credible monthly savings from completed audits where the user provided enough detail to identify a real plan, spend, and team size. It fits this product better than DAU because teams will not use an AI spend audit daily. The product wins when it repeatedly uncovers financially meaningful savings that Credex can help capture.

Three input metrics drive the North Star. First, audit completion rate: visitors who add at least one tool and finish the audit. Second, high-savings rate: completed audits with more than $500/month in savings. Third, post-result capture rate: completed audits that submit email after seeing the result. A secondary quality metric is booked consultation rate among high-savings audits.

I would instrument page source, first tool added, tool count, audit completed, verdict bucket, monthly savings bucket, email captured, share link copied, public report viewed, and consultation clicked. For privacy, raw email and company names should stay in the lead table and not analytics events.

A pivot decision triggers if, after 500 targeted visitors, fewer than 25% complete an audit or fewer than 10% of completed audits show more than $100/month in savings. The first case means the input flow is too much work or the promise is unclear. The second means the target segment is wrong, the audit logic is too conservative, or the product should move toward benchmarking and procurement education instead of savings discovery.
