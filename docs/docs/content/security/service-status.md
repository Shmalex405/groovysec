# Service Status and Notices

This page explains where to see the status of Groovy Security's services, and how and when we tell you about planned maintenance, changes and outages.

## The status page

The status page is at **[groovysec.com/status](https://groovysec.com/status)**. It shows:

- **Live checks** of each service: Whiteout AI in the United States and European Union regions, the admin app's update downloads, and this website. Your browser runs the checks when you open the page and repeats them every two minutes while it stays open, so they show what your network can reach.
- **Active incidents**, with timestamped updates.
- **Planned maintenance** that is scheduled or in progress.
- **The past 90 days** of incidents and maintenance.

Each region's check asks Groovy Security's own Whiteout AI deployment in that region whether it is up. Your organization's deployment is separate. When a problem affects it, we post an incident on the status page and email your administrators, as described below.

A **Client hosted deployment** runs in your own cloud account, so the status page doesn't check it. Notices about the services it uses from Groovy Security, such as update downloads, still appear there.

### What each status means

| Status | Meaning |
|--------|---------|
| **Operational** | The service answered your browser's check promptly and reported no problem. |
| **Degraded** | The service answered slowly or reported a problem, or we have posted an incident with degraded performance or a partial outage. |
| **Down** | The service didn't answer your browser's check, or answered with an error, or we have posted an incident with a major outage. |
| **Responding** | The service answered, but the check can't read its health report from your browser, so it can't tell more. |

A failed check on its own shows what your browser sees. It can also be caused by your own network, such as a firewall or proxy. An incident on the page is our confirmation.

## Notice periods

| Event | How we tell you | When |
|-------|-----------------|------|
| **Planned maintenance**, and other changes that may affect customers | On the status page, and by email to administrators | At least **48 hours** ahead |
| **Outage** | By email to the administrators of affected customers, and on the status page | Within **4 hours** of confirming the outage, with updates at least **daily** until it is resolved |
| **Emergency change** | On the status page, and by email to administrators | As soon as practical |

Make sure your Whiteout AI administrator accounts use email addresses that someone reads, so notices reach your team.

## What your users see during an outage

By default, a Whiteout problem doesn't stop anyone's AI tools: messages are sent and checked afterward. Your organization can choose to hold messages instead. See [When Whiteout Is Unavailable](./governance/when-whiteout-is-unavailable.md).

## Reporting a problem

If something isn't working and the status page doesn't show an incident, email **support@groovysec.com** with what you're seeing, when it started and how many users are affected.
