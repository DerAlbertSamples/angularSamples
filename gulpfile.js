var gulp = require('gulp');
var fs = require('fs');
var inject = require('gulp-inject');
var orderedStreams = require('ordered-read-streams');
var browserSync = require('browser-sync');
var mainBowerFiles = require('main-bower-files');


var config = {
	'bower_components' : './bower_components',
	'siteDir' : './src',
	'appDir' : './src/app',
	'assetsDir' : './src/assets'
};

function browserSyncServe(done){
	browserSync.init({
		server : { baseDir : config.siteDir },
		browser: "chrome"
	});
	done();
}

function browserSyncCss(){
	return gulp.src(config.siteDir + "/css/*.css")
		.pipe(browserSync.stream());
}

function browserSyncReload(done){
	browserSync.reload();
	done();
}

function preview(){
	gulp.watch(config.siteDir + '/css/*.css', browserSyncCss);
	gulp.watch(config.siteDir + '/**/*.html', browserSyncReload);
	gulp.watch(config.appDir + '/**/*.js', browserSyncReload);
}

function injectAssets(){
	var site = config.siteDir;
	var target = gulp.src(site + "/index.html");
	var assetsStream = gulp.src([config.assetsDir + "/**/*"], {read:false});
	var appFiles = [
		config.siteDir + "/css/*.css",
		config.appDir + "/core/*/*.js",
		config.appDir + "/core/*.js",
		config.appDir + "/modules/**/*.js",
		config.appDir + "/*.js"
	];
	var appStream = orderedStreams(appFiles.map(function(file){
		return gulp.src(file, {read:false});
	}));

	return target
		.pipe(inject(assetsStream, { name: 'assets', ignorePath: site.substring(2), relative:false}))
		.pipe(inject(appStream, { name: 'app', ignorePath: site.substring(2), relative:false}))
		.pipe(gulp.dest(site));

}
function cleanAssets(){
	return fs.promises.rm(config.assetsDir, { recursive: true, force: true });
}

function copyAssets(){
	return gulp.src(mainBowerFiles(),{
		'base': config.bower_components,
		'encoding': false
	})
	.pipe(gulp.dest(config.assetsDir));
}

exports['browser-sync'] = browserSyncServe;
exports['browser-sync-css'] = browserSyncCss;
exports['browser-sync-reload'] = browserSyncReload;
exports.preview = gulp.series(browserSyncServe, preview);
exports['inject-assets'] = injectAssets;
exports['clean-assets'] = cleanAssets;
exports['copy-assets'] = gulp.series(cleanAssets, copyAssets);
exports.default = exports['copy-assets'];
