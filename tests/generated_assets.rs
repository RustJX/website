use std::collections::BTreeMap;

use serde_json::Value;

#[test]
fn articles_keep_rendered_mdx_and_card_metadata() {
    let posts: Vec<Value> =
        serde_json::from_str(include_str!(concat!(env!("OUT_DIR"), "/posts.json"))).unwrap();
    let catalog: Vec<Value> =
        serde_json::from_str(include_str!("../content/blog/catalog.json")).unwrap();
    assert_eq!(posts.len(), catalog.len());
    for (post, metadata) in posts.iter().zip(catalog) {
        for (key, value) in metadata.as_object().unwrap() {
            assert_eq!(&post[key], value);
        }
        assert!(!post["paragraphs"].as_array().unwrap().is_empty());
        assert!(post["readMinutes"].as_u64().unwrap() > 0);
        assert!(post["html"].as_str().unwrap().contains("<p>"));
    }
    let post = posts
        .iter()
        .find(|p| p["slug"] == "shipping-a-rustjx-binary")
        .unwrap();
    assert!(
        post["html"]
            .as_str()
            .unwrap()
            .contains("<code class=\"language-sh\">cargo build --locked --release")
    );
    let post = posts
        .iter()
        .find(|p| p["slug"] == "how-much-ram-does-your-server-need")
        .unwrap();
    let html = post["html"].as_str().unwrap();
    assert!(html.contains("<strong>31.2 MiB</strong>"));
    assert!(html.contains("rel=\"noopener noreferrer\""));
}

#[test]
fn every_listed_page_embeds_a_unique_complete_preview() {
    let index: Vec<Value> =
        serde_json::from_str(include_str!(concat!(env!("OUT_DIR"), "/search-pages.json"))).unwrap();
    let images: &[(&str, &[u8])] = include!(concat!(env!("OUT_DIR"), "/social.rs"));
    let mut images: BTreeMap<_, _> = images.iter().copied().collect();
    for page in index {
        let path = page["image"].as_str().unwrap();
        let image = images.remove(path).unwrap();
        assert_eq!(&image[..8], b"\x89PNG\r\n\x1a\n", "{path}");
        assert_eq!(&image[16..20], &1200_u32.to_be_bytes());
        assert_eq!(&image[20..24], &630_u32.to_be_bytes());
        assert_eq!(&image[image.len() - 8..image.len() - 4], b"IEND");
    }
    assert!(images.is_empty());
}
