<?php
/**
 * Plugin Name: Gradient Descent Visual Guide
 * Description: Embeds an interactive Gradient Descent guide or its animated cover/lab shortcodes inside an existing WordPress article.
 * Version: 1.4.1
 * Author: Rohit Sahera
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Text Domain: gradient-descent-guide
 */
if (!defined('ABSPATH')) { exit; }

final class RS_Gradient_Descent_Guide {
    private static $instance = null;

    public static function init() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        add_shortcode('gradient_descent_guide', array($this, 'render_shortcode'));
        add_shortcode('gd_cover', array($this, 'render_cover_shortcode'));
        add_shortcode('gd_lab', array($this, 'render_lab_shortcode'));
        add_action('wp_enqueue_scripts', array($this, 'maybe_enqueue_assets'));
        add_filter('body_class', array($this, 'article_body_class'));
        add_action('init', array($this, 'maybe_invalidate_reading_time_cache'), 20);
    }

    private function post_uses_guide($post) {
        if (!$post instanceof WP_Post) {
            return false;
        }
        $content = (string) $post->post_content;
        return has_shortcode($content, 'gradient_descent_guide')
            || has_shortcode($content, 'gd_cover')
            || has_shortcode($content, 'gd_lab')
            || false !== strpos($content, 'gd-article');
    }

    public function maybe_invalidate_reading_time_cache() {
        $installed_version = get_option('rs_gradient_descent_guide_version');
        if ($installed_version === '1.4.0') {
            return;
        }

        global $wpdb;
        $like = '%' . $wpdb->esc_like('[gradient_descent_guide') . '%';
        $post_ids = $wpdb->get_col($wpdb->prepare(
            "SELECT ID FROM {$wpdb->posts} WHERE post_content LIKE %s AND post_status IN ('publish','private','draft','pending')",
            $like
        ));

        foreach ($post_ids as $post_id) {
            $post = get_post((int) $post_id);
            if (!$post) {
                continue;
            }
            $reading_version = md5('reading-v3|' . $post->post_modified_gmt . '|' . $post->post_content);
            $text_version = md5('readable-v3|' . $post->post_modified_gmt . '|' . $post->post_content);
            delete_transient('rs_reading_time_' . $post->ID . '_' . substr($reading_version, 0, 16));
            delete_transient('rs_article_text_' . $post->ID . '_' . substr($text_version, 0, 16));
        }

        update_option('rs_gradient_descent_guide_version', '1.4.0', false);
    }

    public function article_body_class($classes) {
        if (!is_singular()) {
            return $classes;
        }
        $post = get_queried_object();
        if ($this->post_uses_guide($post)) {
            $classes[] = 'rs-gradient-descent-article';
        }
        return $classes;
    }

    public function maybe_enqueue_assets() {
        if (!is_singular()) {
            return;
        }
        $post = get_post();
        if (!$this->post_uses_guide($post)) {
            return;
        }
        $this->enqueue_assets();
    }

    private function enqueue_assets() {
        $css_file = plugin_dir_path(__FILE__) . 'assets/style.css';
        $js_file  = plugin_dir_path(__FILE__) . 'assets/gradient-descent.js';
        wp_enqueue_style(
            'rs-gradient-descent-guide',
            plugin_dir_url(__FILE__) . 'assets/style.css',
            array(),
            file_exists($css_file) ? filemtime($css_file) : '1.4.0'
        );
        wp_enqueue_script(
            'rs-gradient-descent-guide',
            plugin_dir_url(__FILE__) . 'assets/gradient-descent.js',
            array(),
            file_exists($js_file) ? filemtime($js_file) : '1.4.0',
            true
        );
    }

    private function load_template($filename) {
        $this->enqueue_assets();
        $template = plugin_dir_path(__FILE__) . 'templates/' . $filename;
        if (!is_readable($template)) {
            return '<p>Gradient Descent Guide could not load its template.</p>';
        }
        return file_get_contents($template);
    }

    public function render_shortcode($atts = array(), $content = null) {
        return $this->load_template('gradient-descent.html');
    }

    public function render_cover_shortcode($atts = array(), $content = null) {
        return $this->load_template('cover.html');
    }

    public function render_lab_shortcode($atts = array(), $content = null) {
        return $this->load_template('lab.html');
    }
}
RS_Gradient_Descent_Guide::init();
