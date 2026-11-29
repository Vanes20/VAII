<?php

/** @var \App\Models\Story[] $stories */
/** @var \Framework\Support\LinkGenerator $link */
?>

<div class="dashboard">

        <?php $activePage = 'stories'; require __DIR__ . '/../_Shared/_sidebar.php'; ?>

    <main class="library-main">

        <div class="page-title">
            <div>
                <h1>My Stories</h1>
                <p>Manage your drafts and published stories.</p>
            </div>
        </div>

                <section class="library-toolbar">
                    <label for="story-search">Search:</label>
                    <input type="search" id="story-search" placeholder="Title or description...">

                    <label for="story-filter">Show:</label>
                    <select id="story-filter">
                        <option value="all">All stories</option>
                        <option value="published">Published</option>
                        <option value="draft">Drafts</option>
                    </select>

                    <label for="sort">Sort by:</label>
                    <select id="sort">
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="title">Title (A–Z)</option>
                    </select>

                    <button type="button" id="filter-reset">Reset</button>
                    <span id="story-counter"></span>
                </section>

                <p id="story-empty" hidden>No stories match your filters.</p>

        <section class="owned-stories">

            <?php foreach ($stories as $story) : ?>
                <article class="owned-card"
                         data-id="<?= $story->getId() ?>"
                         data-status="<?= e($story->getStatus()) ?>"
                         data-title="<?= e($story->getTitle()) ?>"
                         data-description="<?= e($story->getDescription()) ?>">

                    <div class="cover"></div>

                    <div class="owned-info">

                        <div class="title-line">
                            <h2><?= e($story->getTitle()) ?></h2>
                            <span class="<?= $story->isPublished() ? 'published' : 'draft' ?>">
                                <?= $story->isPublished() ? 'Published' : 'Draft' ?>
                            </span>
                        </div>

                        <p><?= e($story->getDescription()) ?></p>

                        <div class="story-stats">
                            <span><?= $story->getChaptersCount() ?> chapters</span>
                            <span><?= $story->isPublished() ? 'Published' : 'Not published' ?></span>
                        </div>

                        <div class="card-actions">
                            <a href="<?= $link->url('story.edit', ['id' => $story->getId()]) ?>" class="btn-primary">
                                Edit story
                            </a>

                            <a href="<?= $link->url('chapter.index', ['storyId' => $story->getId()]) ?>" class="btn-secondary">
                                Chapters
                            </a>

                            <form method="post" action="<?= $link->url('story.delete') ?>"
                                  data-confirm="Delete this story and all its chapters?">
                                <input type="hidden" name="id" value="<?= $story->getId() ?>">
                                <button type="submit" class="btn-secondary">Delete</button>
                            </form>
                        </div>

                    </div>

                </article>
            <?php endforeach ?>

            <a class="create-story" href="<?= $link->url('story.add') ?>">
                <span class="plus">+</span>
                <strong>Create a new story</strong>
            </a>

        </section>

    </main>

</div>