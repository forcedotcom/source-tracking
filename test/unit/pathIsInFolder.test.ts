/*
 * Copyright 2026, Salesforce, Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import path, { normalize, sep } from 'node:path';
import { expect } from 'chai';
import sinon from 'sinon';
import { pathIsInAnyFolder, pathIsInFolder } from '../../src/shared/functions';

describe('pathIsInFolder', () => {
  it('does not misidentify partial strings', () => {
    expect(pathIsInFolder(normalize('/foo/bar'))(normalize('/foo/bar-extra/baz'))).to.equal(false);
  });

  it('does not misidentify partial strings (inverse)', () => {
    expect(pathIsInFolder(normalize('/foo/bar-extra'))(normalize('/foo/bar-extra/baz'))).to.equal(true);
  });

  it('single top-level dir is ok', () => {
    expect(pathIsInFolder(normalize('/foo'))(normalize('/foo/bar-extra/baz'))).to.equal(true);
  });

  it('no initial separator on 1st arg is ok', () => {
    expect(pathIsInFolder('foo')(normalize('/foo/bar-extra/baz'))).to.equal(true);
  });

  it('no initial separator on 2nd arg is ok', () => {
    expect(pathIsInFolder(normalize('/foo'))(normalize('foo/bar-extra/baz'))).to.equal(true);
  });

  it('works for deep children', () => {
    expect(pathIsInFolder(normalize('/foo/bar-extra/baz'))(normalize('/foo/bar-extra/baz/some/deep/path'))).to.equal(
      true
    );
  });

  it('returns false for completely unrelated paths', () => {
    expect(pathIsInFolder(normalize('/foo/bar'))(normalize('/baz/qux'))).to.equal(false);
  });

  it('handles relative paths correctly', () => {
    expect(pathIsInFolder('foo/bar')(normalize('foo/bar/baz'))).to.equal(true);
    expect(pathIsInFolder('foo/bar')(normalize('foo/baz'))).to.equal(false);
  });

  it('handles empty folder path gracefully', () => {
    expect(pathIsInFolder('')(normalize('/foo/bar'))).to.equal(false);
  });

  it('handles empty target path gracefully', () => {
    expect(pathIsInFolder(normalize('/foo/bar'))('')).to.equal(false);
  });

  it('handles both paths being empty', () => {
    expect(pathIsInFolder('')('')).to.equal(false);
  });

  it('handles paths with trailing slashes', () => {
    expect(pathIsInFolder(normalize('/foo/bar/'))(normalize('/foo/bar/baz'))).to.equal(true);
    expect(pathIsInFolder(normalize('/foo/bar/'))(normalize('/foo/bar'))).to.equal(true);
    expect(pathIsInFolder(normalize('/foo/bar/'))(normalize('/foo/bar/baz/'))).to.equal(true);
    expect(pathIsInFolder(normalize('/foo/bar/'))(normalize('/foo/bar/'))).to.equal(true);
  });

  it('handles paths with mixed separators', () => {
    // On Windows, backslash is a path separator, so normalize('/foo\\bar') becomes '/foo/bar'
    // On Unix, backslash is a valid filename character, so it stays as '/foo\\bar'
    const isWindows = sep === '\\';
    expect(pathIsInFolder(normalize('/foo\\bar'))(normalize('/foo/bar/baz'))).to.equal(isWindows);
  });

  it('handles exact paths', () => {
    expect(pathIsInFolder(normalize('/foo/bar'))(normalize('/foo/bar'))).to.equal(true);
  });
});

describe('pathIsInAnyFolder', () => {
  it('matches a file in any of the folders', () => {
    const inAny = pathIsInAnyFolder(['foo/bar', 'baz']);
    expect(['foo/bar/a', 'baz/b', 'baz', 'qux/d'].map(inAny)).to.deep.equal([true, true, true, false]);
  });

  it('normalizes each folder and each file once', () => {
    const normalizeSpy = sinon.spy(path, 'normalize');
    try {
      const inAny = pathIsInAnyFolder(['foo', 'bar']);
      expect(['foo/a', 'bar/b', 'baz/c'].map(inAny)).to.deep.equal([true, true, false]);
      // 2 folders + 3 files
      expect(normalizeSpy.callCount).to.equal(5);
    } finally {
      normalizeSpy.restore();
    }
  });
});
