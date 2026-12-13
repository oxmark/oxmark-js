//! WebAssembly bindings of Oxmark. The JavaScript entry points in `js/` wrap
//! these exports: they parse the frontmatter JSON and pick the default
//! highlighter.

use std::fmt::Write;

use js_sys::{Array, Object, Reflect};
use oxmark::oxmaid::RenderOptions;
use oxmark::{Highlight, HtmlOptions, Mermaid};
use sha2::{Digest, Sha256};
use wasm_bindgen::prelude::*;

mod options;

use options::{MermaidMode, Settings};

/// A syntax highlighter: TextMate grammars and the GitHub light and dark
/// themes. Code blocks in a language it does not know render unhighlighted.
#[wasm_bindgen]
pub struct Highlighter {
    inner: oxlight::Highlighter,
}

fn load_themes(highlighter: &mut oxlight::Highlighter) -> Result<(), JsValue> {
    for theme in [
        include_str!("../assets/themes/github-light.json"),
        include_str!("../assets/themes/github-dark.json"),
    ] {
        highlighter.load_theme_json(theme).map_err(error)?;
    }
    Ok(())
}

fn error(error: impl std::fmt::Display) -> JsValue {
    js_sys::Error::new(&error.to_string()).into()
}

#[wasm_bindgen]
impl Highlighter {
    /// A highlighter without grammars: add them with `loadLanguage`.
    #[wasm_bindgen(constructor)]
    #[allow(clippy::new_without_default)]
    pub fn new() -> Result<Highlighter, JsValue> {
        let mut inner = oxlight::Highlighter::new();
        load_themes(&mut inner)?;
        Ok(Highlighter { inner })
    }

    /// A highlighter over a grammar pack (`@oxmark/oxmark/grammars.bin`, Shiki's
    /// grammars). A grammar is decompressed and compiled the first time a
    /// document uses it. The pack stays in memory for the life of the page
    /// or process, so create this highlighter once.
    #[wasm_bindgen(js_name = withBundledGrammars)]
    pub fn with_bundled_grammars(pack: Vec<u8>) -> Result<Highlighter, JsValue> {
        let pack: &'static [u8] = Box::leak(pack.into_boxed_slice());
        let mut inner = oxlight::Highlighter::with_bundled_grammars(pack).map_err(error)?;
        load_themes(&mut inner)?;
        Ok(Highlighter { inner })
    }

    /// Adds a TextMate grammar given as JSON, such as a file of the
    /// `tm-grammars` package, and returns the names it is known by.
    #[wasm_bindgen(js_name = loadLanguage)]
    pub fn load_language(&mut self, grammar: &str) -> Result<Vec<String>, JsValue> {
        self.inner.load_language_json(grammar).map_err(error)
    }

    /// The names of the languages loaded so far.
    #[wasm_bindgen(getter)]
    pub fn languages(&self) -> Vec<String> {
        self.inner.loaded_languages()
    }

    /// The CSS of the classes that the `style-to-class` transformer has made
    /// with this highlighter so far, like Shiki's `getCSS()`.
    #[wasm_bindgen(js_name = styleToClassCss)]
    pub fn style_to_class_css(&self) -> String {
        self.inner.style_to_class_css()
    }

    /// Forgets the classes of the `style-to-class` transformer, like Shiki's
    /// `clearRegistry()`.
    #[wasm_bindgen(js_name = clearStyleToClass)]
    pub fn clear_style_to_class(&self) {
        self.inner.clear_style_to_class();
    }
}

/// A heading for a table of contents: level, id and text.
type Heading = (u8, Option<String>, String);

struct Rendered {
    html: String,
    /// The frontmatter as JSON and the headings, for `render`.
    document: Option<(Option<String>, Vec<Heading>)>,
}

fn render_with(
    markdown: &str,
    options: &JsValue,
    highlighter: Option<&Highlighter>,
    with_document: bool,
) -> Result<Rendered, JsValue> {
    let settings = Settings::from_js(options)?;
    let document = oxmark::parse_with(markdown, &settings.parse);
    let svg_mermaid = settings.mermaid == MermaidMode::Svg;
    let svg = RenderOptions {
        id_prefix: match &settings.id_prefix {
            Some(prefix) => prefix.clone(),
            None if svg_mermaid && may_have_mermaid(markdown) => id_prefix(markdown),
            // No diagram can be rendered, so the prefix is never used.
            None => String::new(),
        },
        ..RenderOptions::default()
    };
    let html = HtmlOptions {
        style: settings.style,
        raw_html: settings.raw_html,
        sanitize: settings.sanitize,
        dangerous_urls: settings.dangerous_urls,
        tagfilter: settings.tagfilter,
        unwrap: settings.unwrap,
        highlight: highlighter.map(|h| {
            Highlight::new(&h.inner)
                .themes("github-light", "github-dark")
                .transformers(&settings.transformers)
        }),
        mermaid: match settings.mermaid {
            MermaidMode::Svg => Mermaid::Svg(&svg),
            MermaidMode::Component => Mermaid::COMPONENT,
            MermaidMode::Off => Mermaid::Off,
        },
    };
    let mut output = String::with_capacity(markdown.len() + markdown.len() / 4);
    oxmark::render_html_to(&document, &html, &mut output);
    Ok(Rendered {
        html: output,
        document: with_document.then(|| {
            (
                document.frontmatter_json(),
                document
                    .headings()
                    .into_iter()
                    .map(|h| (h.level, h.id.map(str::to_owned), h.text))
                    .collect(),
            )
        }),
    })
}

/// Renders Markdown to HTML, without highlighting.
#[wasm_bindgen(js_name = toHtml)]
pub fn to_html(markdown: &str, options: &JsValue) -> Result<String, JsValue> {
    Ok(render_with(markdown, options, None, false)?.html)
}

/// Renders Markdown without highlighting, and returns
/// `{ html, frontmatter, headings }` with the frontmatter as a JSON string,
/// or `null`.
#[wasm_bindgen]
pub fn render(markdown: &str, options: &JsValue) -> Result<Object, JsValue> {
    rendered_object(render_with(markdown, options, None, true)?)
}

#[wasm_bindgen]
impl Highlighter {
    /// Renders Markdown to HTML, highlighting code blocks.
    #[wasm_bindgen(js_name = toHtml)]
    pub fn to_html(&self, markdown: &str, options: &JsValue) -> Result<String, JsValue> {
        Ok(render_with(markdown, options, Some(self), false)?.html)
    }

    /// Like the `render` function, highlighting code blocks.
    pub fn render(&self, markdown: &str, options: &JsValue) -> Result<Object, JsValue> {
        rendered_object(render_with(markdown, options, Some(self), true)?)
    }
}

fn rendered_object(rendered: Rendered) -> Result<Object, JsValue> {
    let (frontmatter, headings) = rendered.document.unwrap_or_default();
    let out = Object::new();
    let set = |target: &Object, key: &str, value: JsValue| {
        Reflect::set(target, &JsValue::from_str(key), &value).map(drop)
    };
    set(&out, "html", rendered.html.into())?;
    set(
        &out,
        "frontmatter",
        frontmatter.map_or(JsValue::NULL, JsValue::from),
    )?;
    let list = Array::new_with_length(headings.len() as u32);
    for (i, (level, id, text)) in headings.into_iter().enumerate() {
        let heading = Object::new();
        set(&heading, "level", level.into())?;
        set(&heading, "id", id.map_or(JsValue::NULL, JsValue::from))?;
        set(&heading, "text", text.into())?;
        list.set(i as u32, heading.into());
    }
    set(&out, "headings", list.into())?;
    Ok(out)
}

/// Whether the Markdown may hold a Mermaid code block, whose info string
/// starts with `mermaid` once character references are decoded. Hashing the
/// whole document costs several percent of a render, so it is skipped when
/// no diagram is possible.
fn may_have_mermaid(markdown: &str) -> bool {
    markdown.contains("mermaid") || markdown.contains("&#")
}

/// The prefix of the Mermaid SVG ids: derived from the Markdown, so the same
/// document always renders to the same HTML, while different documents on
/// one page get different ids.
fn id_prefix(markdown: &str) -> String {
    let digest = Sha256::digest(markdown.as_bytes());
    let mut prefix = String::from("oxmark-");
    for byte in &digest[..6] {
        let _ = write!(prefix, "{byte:02x}");
    }
    prefix
}
