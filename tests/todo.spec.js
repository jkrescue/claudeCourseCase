const { test, expect } = require('@playwright/test');

// 测试套件：Todo List 功能测试
test.describe('Todo List 功能测试', () => {

    // 每个测试前导航到应用页面
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        // 等待页面加载完成
        await page.waitForSelector('.todo-app');
        // 清除 localStorage
        await page.evaluate(() => localStorage.clear());
        await page.reload();
    });

    // 测试用例 1: 页面加载
    test('页面加载 - 应正确显示标题、输入框和空列表', async ({ page }) => {
        // 验证标题
        await expect(page.locator('.todo-title')).toHaveText('Todo List');
        await expect(page.locator('.todo-subtitle')).toHaveText('高效管理你的每一天');

        // 验证输入框存在
        await expect(page.locator('#todo-input')).toBeVisible();
        await expect(page.locator('#todo-input')).toHaveAttribute('placeholder', '添加新任务...');

        // 验证添加按钮存在
        await expect(page.locator('#add-btn')).toBeVisible();

        // 验证筛选按钮存在
        await expect(page.locator('.filter-btn[data-filter="all"]')).toHaveText('全部');
        await expect(page.locator('.filter-btn[data-filter="active"]')).toHaveText('进行中');
        await expect(page.locator('.filter-btn[data-filter="completed"]')).toHaveText('已完成');

        // 验证空状态显示
        await expect(page.locator('#empty-state')).toBeVisible();
        await expect(page.locator('#empty-state p')).toHaveText('没有任务，开始添加吧！');
    });

    // 测试用例 2: 添加任务
    test('添加任务 - 输入文本后按Enter或点击按钮，任务应出现在列表', async ({ page }) => {
        const taskText = '学习 Playwright 自动化测试';

        // 通过点击按钮添加任务
        await page.fill('#todo-input', taskText);
        await page.click('#add-btn');

        // 验证任务出现在列表中
        await expect(page.locator('.todo-item')).toHaveCount(1);
        await expect(page.locator('.todo-text')).toHaveText(taskText);

        // 验证输入框已清空
        await expect(page.locator('#todo-input')).toHaveValue('');

        // 通过 Enter 键添加任务
        await page.fill('#todo-input', '第二个任务');
        await page.press('#todo-input', 'Enter');

        // 验证两个任务都在列表中
        await expect(page.locator('.todo-item')).toHaveCount(2);
    });

    // 测试用例 3: 添加空任务
    test('添加空任务 - 不应添加空任务', async ({ page }) => {
        // 尝试添加空任务（点击按钮）
        await page.click('#add-btn');
        await expect(page.locator('.todo-item')).toHaveCount(0);
        await expect(page.locator('#empty-state')).toBeVisible();

        // 尝试添加空白任务
        await page.fill('#todo-input', '   ');
        await page.press('#todo-input', 'Enter');
        await expect(page.locator('.todo-item')).toHaveCount(0);
    });

    // 测试用例 4: 标记完成
    test('标记完成 - 点击checkbox，任务应显示完成状态', async ({ page }) => {
        // 添加任务
        await page.fill('#todo-input', '需要完成的任务');
        await page.click('#add-btn');

        // 点击复选框
        await page.click('.todo-checkbox');

        // 验证任务有完成状态样式
        await expect(page.locator('.todo-item')).toHaveClass(/completed/);

        // 验证复选框被选中
        await expect(page.locator('.todo-checkbox')).toBeChecked();

        // 验证任务文本有划线效果
        await expect(page.locator('.todo-text')).toHaveCSS('text-decoration', /line-through/);
    });

    // 测试用例 5: 取消完成
    test('取消完成 - 再次点击checkbox，任务应恢复未完成状态', async ({ page }) => {
        // 添加并完成任务
        await page.fill('#todo-input', '可切换状态的任务');
        await page.click('#add-btn');
        await page.click('.todo-checkbox');

        // 验证已完成
        await expect(page.locator('.todo-item')).toHaveClass(/completed/);

        // 再次点击复选框
        await page.click('.todo-checkbox');

        // 验证任务不再有完成状态
        await expect(page.locator('.todo-item')).not.toHaveClass(/completed/);
        await expect(page.locator('.todo-checkbox')).not.toBeChecked();
    });

    // 测试用例 6: 删除任务
    test('删除任务 - 点击删除按钮，任务应从列表移除', async ({ page }) => {
        // 添加任务
        await page.fill('#todo-input', '将被删除的任务');
        await page.click('#add-btn');

        // 验证任务存在
        await expect(page.locator('.todo-item')).toHaveCount(1);

        // 悬停显示删除按钮并点击
        await page.hover('.todo-item');
        await page.click('.delete-btn');

        // 等待删除动画完成
        await page.waitForTimeout(400);

        // 验证任务已删除
        await expect(page.locator('.todo-item')).toHaveCount(0);
        await expect(page.locator('#empty-state')).toBeVisible();
    });

    // 测试用例 7: 筛选-全部
    test('筛选-全部 - 应显示所有任务', async ({ page }) => {
        // 添加多个任务
        await page.fill('#todo-input', '任务1-未完成');
        await page.click('#add-btn');
        await page.fill('#todo-input', '任务2-未完成');
        await page.click('#add-btn');
        await page.fill('#todo-input', '任务3-将完成');
        await page.click('#add-btn');

        // 完成其中一个任务
        const thirdCheckbox = page.locator('.todo-checkbox').nth(2);
        await thirdCheckbox.click();

        // 切换到"全部"筛选（默认）
        await page.click('.filter-btn[data-filter="all"]');

        // 验证所有任务都显示
        await expect(page.locator('.todo-item')).toHaveCount(3);
    });

    // 测试用例 8: 筛选-进行中
    test('筛选-进行中 - 只显示未完成任务', async ({ page }) => {
        // 添加多个任务 (新任务在前面)
        await page.fill('#todo-input', '未完成任务1');
        await page.click('#add-btn');
        await page.fill('#todo-input', '未完成任务2');
        await page.click('#add-btn');
        await page.fill('#todo-input', '已完成任务');
        await page.click('#add-btn');

        // 完成最后一个添加的任务 (在列表中是第一个)
        const firstCheckbox = page.locator('.todo-checkbox').first();
        await firstCheckbox.click();

        // 切换到"进行中"筛选
        await page.click('.filter-btn[data-filter="active"]');

        // 验证只显示未完成任务 (2个)
        await expect(page.locator('.todo-item')).toHaveCount(2);
    });

    // 测试用例 9: 筛选-已完成
    test('筛选-已完成 - 只显示已完成任务', async ({ page }) => {
        // 添加多个任务
        await page.fill('#todo-input', '未完成任务');
        await page.click('#add-btn');
        await page.fill('#todo-input', '已完成任务1');
        await page.click('#add-btn');
        await page.fill('#todo-input', '已完成任务2');
        await page.click('#add-btn');

        // 完成最后两个任务
        await page.locator('.todo-checkbox').nth(1).click();
        await page.locator('.todo-checkbox').nth(2).click();

        // 切换到"已完成"筛选
        await page.click('.filter-btn[data-filter="completed"]');

        // 验证只显示已完成任务
        await expect(page.locator('.todo-item')).toHaveCount(2);
        await expect(page.locator('.todo-item').first()).toHaveClass(/completed/);
    });

    // 测试用例 10: 本地存储
    test('本地存储 - 刷新页面后任务数据应保持', async ({ page }) => {
        // 添加任务
        const taskText = '需要持久化的任务';
        await page.fill('#todo-input', taskText);
        await page.click('#add-btn');

        // 完成任务
        await page.click('.todo-checkbox');

        // 刷新页面
        await page.reload();
        await page.waitForSelector('.todo-app');

        // 验证任务仍然存在且状态正确
        await expect(page.locator('.todo-item')).toHaveCount(1);
        await expect(page.locator('.todo-text')).toHaveText(taskText);
        await expect(page.locator('.todo-item')).toHaveClass(/completed/);
        await expect(page.locator('.todo-checkbox')).toBeChecked();
    });

    // 测试用例 11: 任务计数
    test('任务计数 - 应正确显示剩余任务数量', async ({ page }) => {
        // 添加3个任务
        await page.fill('#todo-input', '任务1');
        await page.click('#add-btn');
        await page.fill('#todo-input', '任务2');
        await page.click('#add-btn');
        await page.fill('#todo-input', '任务3');
        await page.click('#add-btn');

        // 验证初始计数
        await expect(page.locator('#task-count')).toHaveText('3 个待办任务');

        // 完成一个任务
        await page.locator('.todo-checkbox').first().click();
        await expect(page.locator('#task-count')).toHaveText('2 个待办任务');

        // 完成所有任务
        await page.locator('.todo-checkbox').nth(1).click();
        await page.locator('.todo-checkbox').nth(2).click();
        await expect(page.locator('#task-count')).toHaveText('0 个待办任务');
    });

    // 测试用例 12: 响应式布局
    test('响应式布局 - 移动端和桌面端都应正常显示', async ({ page }) => {
        // 添加任务
        await page.fill('#todo-input', '响应式测试任务');
        await page.click('#add-btn');

        // 桌面端验证
        await page.setViewportSize({ width: 1200, height: 800 });
        await expect(page.locator('.todo-app')).toBeVisible();
        await expect(page.locator('.todo-item')).toBeVisible();

        // 平板端验证
        await page.setViewportSize({ width: 768, height: 1024 });
        await expect(page.locator('.todo-app')).toBeVisible();
        await expect(page.locator('.todo-item')).toBeVisible();

        // 手机端验证
        await page.setViewportSize({ width: 375, height: 667 });
        await expect(page.locator('.todo-app')).toBeVisible();
        await expect(page.locator('.todo-item')).toBeVisible();

        // 验证输入区域在手机端正常显示
        await expect(page.locator('#todo-input')).toBeVisible();
        await expect(page.locator('#add-btn')).toBeVisible();
    });

    // 测试用例 13: 清除已完成任务
    test('清除已完成 - 应批量删除已完成任务', async ({ page }) => {
        // 添加任务 (新任务在前面: 已完成任务2, 已完成任务1, 未完成任务)
        await page.fill('#todo-input', '未完成任务');
        await page.click('#add-btn');
        await page.fill('#todo-input', '已完成任务1');
        await page.click('#add-btn');
        await page.fill('#todo-input', '已完成任务2');
        await page.click('#add-btn');

        // 完成前两个任务 (已完成任务2 和 已完成任务1)
        await page.locator('.todo-checkbox').nth(0).click();
        await page.locator('.todo-checkbox').nth(1).click();

        // 验证清除按钮显示
        await expect(page.locator('#clear-completed')).toBeVisible();

        // 点击清除已完成
        await page.click('#clear-completed');

        // 等待动画
        await page.waitForTimeout(400);

        // 验证只剩一个未完成
        await expect(page.locator('.todo-item')).toHaveCount(1);
    });

    // 测试用例 14: 特殊字符任务
    test('特殊字符任务 - 应正确处理包含HTML特殊字符的任务', async ({ page }) => {
        const specialText = '<script>alert("xss")</script> & 测试';

        await page.fill('#todo-input', specialText);
        await page.click('#add-btn');

        // 验证任务文本正确显示（不被解析为HTML）
        await expect(page.locator('.todo-text')).toHaveText(specialText);

        // 验证没有script标签被注入
        const pageContent = await page.content();
        expect(pageContent).not.toContain('<script>alert');
    });

    // 测试用例 15: 快速连续添加
    test('快速添加 - 应正确处理快速连续添加多个任务', async ({ page }) => {
        // 快速添加多个任务
        await page.fill('#todo-input', '任务1');
        await page.press('#todo-input', 'Enter');
        await page.fill('#todo-input', '任务2');
        await page.press('#todo-input', 'Enter');
        await page.fill('#todo-input', '任务3');
        await page.press('#todo-input', 'Enter');

        // 验证所有任务都被添加
        await expect(page.locator('.todo-item')).toHaveCount(3);

        // 验证任务顺序（新任务在前面）
        const texts = await page.locator('.todo-text').allTextContents();
        expect(texts).toEqual(['任务3', '任务2', '任务1']);
    });
});
