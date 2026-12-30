<?php
/**
 * Plugin Name:       Headless WP Starter — Preview Link
 * Description:       Rewrites WordPress post/page preview links to point at the Next.js frontend in Draft Mode.
 * Version:           1.0.0
 * Author:            Adam Johnson
 * License:           MIT
 *
 * Configuration (wp-config.php or environment variables):
 *   define( 'HWPS_FRONTEND_URL', 'https://your-site.vercel.app' );
 *   define( 'HWPS_PREVIEW_SECRET', 'same-value-as-WORDPRESS_PREVIEW_SECRET' );
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Read a plugin setting from a constant, environment variable, or WP option.
 */
function hwps_setting( string $constant, string $env, string $option ): string {
	if ( defined( $constant ) ) {
		return (string) constant( $constant );
	}
	$from_env = getenv( $env );
	if ( $from_env ) {
		return (string) $from_env;
	}
	return (string) get_option( $option, '' );
}

/**
 * Point the WordPress "Preview" button at the Next.js frontend.
 *
 * @param string  $link Default WordPress preview link.
 * @param WP_Post $post Post or page being previewed.
 * @return string
 */
function hwps_filter_preview_link( string $link, $post ): string {
	$frontend = rtrim( hwps_setting( 'HWPS_FRONTEND_URL', 'HEADLESS_FRONTEND_URL', 'hwps_frontend_url' ), '/' );
	$secret   = hwps_setting( 'HWPS_PREVIEW_SECRET', 'HEADLESS_PREVIEW_SECRET', 'hwps_preview_secret' );

	if ( '' === $frontend || '' === $secret || ! ( $post instanceof WP_Post ) ) {
		return $link;
	}

	$type = 'page' === $post->post_type ? 'page' : 'post';
	$path = 'page' === $type ? '/' . $post->post_name : '/blog/' . $post->post_name;

	return add_query_arg(
		array(
			'secret' => $secret,
			'slug'   => $post->post_name,
			'type'   => $type,
		),
		$frontend . $path
	);
}
add_filter( 'preview_post_link', 'hwps_filter_preview_link', 10, 2 );

/**
 * Register the two options so they can be stored in the database instead of wp-config.php.
 */
function hwps_register_settings(): void {
	register_setting( 'general', 'hwps_frontend_url', array( 'type' => 'string', 'sanitize_callback' => 'esc_url_raw' ) );
	register_setting( 'general', 'hwps_preview_secret', array( 'type' => 'string', 'sanitize_callback' => 'sanitize_text_field' ) );

	add_settings_field( 'hwps_frontend_url', 'Headless frontend URL', 'hwps_render_text_field', 'general', 'default', array( 'option' => 'hwps_frontend_url', 'placeholder' => 'https://your-site.vercel.app' ) );
	add_settings_field( 'hwps_preview_secret', 'Headless preview secret', 'hwps_render_text_field', 'general', 'default', array( 'option' => 'hwps_preview_secret', 'placeholder' => 'same as WORDPRESS_PREVIEW_SECRET' ) );
}
add_action( 'admin_init', 'hwps_register_settings' );

/**
 * Render a simple settings text input.
 *
 * @param array $args Field arguments.
 */
function hwps_render_text_field( array $args ): void {
	printf(
		'<input type="text" name="%1$s" id="%1$s" value="%2$s" placeholder="%3$s" class="regular-text" />',
		esc_attr( $args['option'] ),
		esc_attr( (string) get_option( $args['option'], '' ) ),
		esc_attr( $args['placeholder'] )
	);
}

/**
 * Optional: automatically notify the Next.js revalidation endpoint when content changes.
 *
 * Define HWPS_REVALIDATION_SECRET and HWPS_FRONTEND_URL to enable.
 *
 * @param int     $post_id Post ID.
 * @param WP_Post $post    Post object.
 */
function hwps_notify_revalidation( int $post_id, $post ): void {
	if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
		return;
	}
	if ( ! ( $post instanceof WP_Post ) || ! in_array( $post->post_type, array( 'post', 'page' ), true ) ) {
		return;
	}

	$frontend = rtrim( hwps_setting( 'HWPS_FRONTEND_URL', 'HEADLESS_FRONTEND_URL', 'hwps_frontend_url' ), '/' );
	$secret   = hwps_setting( 'HWPS_REVALIDATION_SECRET', 'HEADLESS_REVALIDATION_SECRET', 'hwps_revalidation_secret' );
	if ( '' === $frontend || '' === $secret ) {
		return;
	}

	wp_remote_post(
		$frontend . '/api/revalidate',
		array(
			'timeout'  => 10,
			'blocking' => false,
			'headers'  => array(
				'Content-Type'      => 'application/json',
				'x-webhook-secret'  => $secret,
			),
			'body'     => wp_json_encode(
				array(
					'slug'      => $post->post_name,
					'post_type' => $post->post_type,
					'action'    => 'save_post',
				)
			),
		)
	);
}
add_action( 'save_post', 'hwps_notify_revalidation', 20, 2 );
