# Gradient Descent Visual Guide

An interactive WordPress plugin (**v1.4.1**) that embeds a hands-on linear regression and batch gradient descent lab directly inside an article — built for [rohitsahera.com](https://rohitsahera.com/).

Instead of static formulas, readers adjust parameters and watch real batch-gradient updates step down the loss curve using one consistent five-point dataset.

## Shortcodes

| Shortcode | What it renders |
| :--- | :--- |
| `[gradient_descent_guide]` | Full interactive visual guide and explanation |
| `[gd_cover]` | Animated cover graphic |
| `[gd_lab]` | Standalone interactive batch gradient descent lab |

Assets are enqueued **only** on posts that actually use one of the shortcodes (`post_uses_guide`), keeping the rest of the site lightweight.

## Installation

1. Zip this folder (or download from GitHub as a ZIP).
2. In WordPress Admin, go to **Plugins → Add New → Upload Plugin**.
3. Activate **Gradient Descent Visual Guide**.
4. Place `[gradient_descent_guide]`, `[gd_cover]`, or `[gd_lab]` in any post.
5. Clear your page cache if using one.

## Requirements

- WordPress **6.0+**
- PHP **7.4+**

## Project Layout

```text
gradient-descent-guide.php   # Plugin entrypoint, shortcodes & scoped asset loading
assets/
  gradient-descent.js        # Live batch-gradient updates & loss calculation
  style.css                  # Editorial layout & responsive chart styling
templates/
  gradient-descent.html      # Full article guide markup
  cover.html                 # Animated cover template
  lab.html                   # Standalone interactive lab template
CHANGELOG.txt                # Release history
readme.txt                   # WordPress plugin notes
```

## License

GPL-2.0-or-later (WordPress plugin standard). Built by [Rohit Sahera](https://rohitsahera.com/).
