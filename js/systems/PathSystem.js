// ===== PATH SYSTEM =====

class PathSystem {
    constructor() {
        this.paths = {};
        this.currentPath = null;
        this.waypoints = [];
        this.pathLength = 0;
    }

    /**
     * Create path from waypoints
     */
    createPath(name, waypoints) {
        const path = {
            name: name,
            waypoints: waypoints,
            segments: [],
            totalLength: 0
        };

        // Calculate segments
        for (let i = 1; i < waypoints.length; i++) {
            const p1 = waypoints[i - 1];
            const p2 = waypoints[i];

            const segment = {
                start: p1,
                end: p2,
                length: Helpers.distance(p1.x, p1.y, p2.x, p2.y),
                angle: Helpers.angle(p1.x, p1.y, p2.x, p2.y)
            };

            path.segments.push(segment);
            path.totalLength += segment.length;
        }

        this.paths[name] = path;
        return path;
    }

    /**
     * Get position on path by progress (0-1)
     */
    getPositionOnPath(path, progress) {
        if (!path || path.segments.length === 0) {
            return { x: 0, y: 0, angle: 0 };
        }

        progress = Math.max(0, Math.min(1, progress));
        const targetDistance = progress * path.totalLength;

        let currentDistance = 0;

        for (let i = 0; i < path.segments.length; i++) {
            const segment = path.segments[i];

            if (currentDistance + segment.length >= targetDistance) {
                // Position is in this segment
                const segmentProgress = (targetDistance - currentDistance) / segment.length;
                
                return {
                    x: segment.start.x + (segment.end.x - segment.start.x) * segmentProgress,
                    y: segment.start.y + (segment.end.y - segment.start.y) * segmentProgress,
                    angle: segment.angle
                };
            }

            currentDistance += segment.length;
        }

        // Return end position
        const lastSegment = path.segments[path.segments.length - 1];
        return {
            x: lastSegment.end.x,
            y: lastSegment.end.y,
            angle: lastSegment.angle
        };
    }

    /**
     * Get path by name
     */
    getPath(name) {
        return this.paths[name];
    }

    /**
     * Set current path
     */
    setCurrentPath(name) {
        this.currentPath = this.paths[name];
        return this.currentPath;
    }

    /**
     * Draw path on canvas
     */
    drawPath(ctx, path, color = '#8B4513', width = 40) {
        if (!path || path.waypoints.length < 2) return;

        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        ctx.moveTo(path.waypoints[0].x, path.waypoints[0].y);

        for (let i = 1; i < path.waypoints.length; i++) {
            ctx.lineTo(path.waypoints[i].x, path.waypoints[i].y);
        }

        ctx.stroke();

        // Draw waypoint markers
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        path.waypoints.forEach((wp, index) => {
            if (index === 0) {
                // Start marker
                ctx.fillStyle = '#4CAF50';
                ctx.beginPath();
                ctx.arc(wp.x, wp.y, 15, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('S', wp.x, wp.y);
            } else if (index === path.waypoints.length - 1) {
                // End marker
                ctx.fillStyle = '#FF4444';
                ctx.beginPath();
                ctx.arc(wp.x, wp.y, 15, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('E', wp.x, wp.y);
            }
        });
    }

    /**
     * Create default map paths
     */
    createDefaultPaths(canvasWidth, canvasHeight) {
        // Map 1: Simple Path
        this.createPath('map1', [
            { x: 0, y: canvasHeight / 2 },
            { x: canvasWidth / 4, y: canvasHeight / 2 },
            { x: canvasWidth / 4, y: canvasHeight / 4 },
            { x: canvasWidth * 3 / 4, y: canvasHeight / 4 },
            { x: canvasWidth * 3 / 4, y: canvasHeight * 3 / 4 },
            { x: canvasWidth, y: canvasHeight * 3 / 4 }
        ]);

        // Map 2: Zigzag Path
        this.createPath('map2', [
            { x: 0, y: canvasHeight / 2 },
            { x: canvasWidth / 3, y: canvasHeight / 4 },
            { x: canvasWidth * 2 / 3, y: canvasHeight * 3 / 4 },
            { x: canvasWidth, y: canvasHeight / 2 }
        ]);

        // Map 3: Complex Path
        this.createPath('map3', [
            { x: 0, y: canvasHeight / 2 },
            { x: canvasWidth / 5, y: canvasHeight / 2 },
            { x: canvasWidth / 5, y: canvasHeight / 5 },
            { x: canvasWidth * 2 / 5, y: canvasHeight / 5 },
            { x: canvasWidth * 2 / 5, y: canvasHeight * 4 / 5 },
            { x: canvasWidth * 3 / 5, y: canvasHeight * 4 / 5 },
            { x: canvasWidth * 3 / 5, y: canvasHeight / 5 },
            { x: canvasWidth * 4 / 5, y: canvasHeight / 5 },
            { x: canvasWidth * 4 / 5, y: canvasHeight / 2 },
            { x: canvasWidth, y: canvasHeight / 2 }
        ]);

        // Set default path
        this.setCurrentPath('map1');
    }

    /**
     * Check if point is on path
     */
    isPointOnPath(x, y, path, threshold = 30) {
        if (!path) return false;

        for (const segment of path.segments) {
            const distance = this.pointToSegmentDistance(
                x, y,
                segment.start.x, segment.start.y,
                segment.end.x, segment.end.y
            );

            if (distance <= threshold) {
                return true;
            }
        }

        return false;
    }

    /**
     * Calculate distance from point to line segment
     */
    pointToSegmentDistance(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lengthSquared = dx * dx + dy * dy;

        if (lengthSquared === 0) {
            return Helpers.distance(px, py, x1, y1);
        }

        let t = ((px - x1) * dx + (py - y1) * dy) / lengthSquared;
        t = Math.max(0, Math.min(1, t));

        const projX = x1 + t * dx;
        const projY = y1 + t * dy;

        return Helpers.distance(px, py, projX, projY);
    }

    /**
     * Get path cells for grid-based placement
     */
    getPathCells(path, gridSize) {
        const cells = new Set();

        if (!path) return cells;

        path.segments.forEach(segment => {
            const steps = Math.ceil(segment.length / (gridSize / 2));

            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                const x = segment.start.x + (segment.end.x - segment.start.x) * t;
                const y = segment.start.y + (segment.end.y - segment.start.y) * t;

                const gridX = Math.floor(x / gridSize);
                const gridY = Math.floor(y / gridSize);
                cells.add(`${gridX},${gridY}`);
            }
        });

        return cells;
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PathSystem;
}