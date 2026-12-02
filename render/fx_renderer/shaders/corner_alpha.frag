// Note: Returns 0.0 if outside, 1.0 if inside the bounds. The is_cutout parameter
// reverses this, 0.0 inside cutout and 1.0 for outside cutout.
float corner_alpha(vec2 size, vec2 position, bool is_cutout,
		float radius_tl, float radius_tr, float radius_bl, float radius_br) {
	if (radius_tl <= 0.0
			&& radius_tr <= 0.0
			&& radius_bl <= 0.0
			&& radius_br <= 0.0) {
		return 1.0;
	}

	vec2 relative_pos = (gl_FragCoord.xy - position);

	if (relative_pos.x < 0.0 || relative_pos.y < 0.0
			|| relative_pos.x > size.x || relative_pos.y > size.y) {
		if (is_cutout) {
			return 1.0;
		}
		discard;
	}

	bool is_top_left = radius_tl > 0.0
		&& relative_pos.x <= radius_tl
		&& relative_pos.y <= radius_tl;
	bool is_top_right = radius_tr > 0.0
		&& relative_pos.x >= size.x - radius_tr
		&& relative_pos.y <= radius_tr;
	bool is_bottom_left = radius_bl > 0.0
		&& relative_pos.x <= radius_bl
		&& relative_pos.y >= size.y - radius_bl;
	bool is_bottom_right = radius_br > 0.0
		&& relative_pos.x >= size.x - radius_br
		&& relative_pos.y >= size.y - radius_br;
	if (!is_top_left && !is_top_right && !is_bottom_left && !is_bottom_right) {
		if (is_cutout) {
			discard;
		}
		return 1.0;
	}

	// Evaluate only the containing corner, in its local coordinate system.
	// Subtracting a full window extent twice loses small pixel distances
	// on wide surfaces when fragment arithmetic uses reduced precision.
	vec2 local_pos;
	float radius;
	if (is_top_left) {
		local_pos = relative_pos;
		radius = radius_tl;
	} else if (is_top_right) {
		local_pos = vec2(size.x - relative_pos.x, relative_pos.y);
		radius = radius_tr;
	} else if (is_bottom_left) {
		local_pos = vec2(relative_pos.x, size.y - relative_pos.y);
		radius = radius_bl;
	} else {
		local_pos = size - relative_pos;
		radius = radius_br;
	}
	float dist = length(local_pos - vec2(radius)) - radius;

	float result = smoothstep(0.0, 1.0, dist);
	return is_cutout ? result : 1.0 - result;
}
